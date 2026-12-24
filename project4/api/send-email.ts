import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { handleSummary } from "../server/emailHandler.js";

function adminApp() {
  return getApps()[0] ?? initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n"),
    }),
  });
}
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return res.status(405).json({error:"Method not allowed"}); }
  const authorization = typeof req.headers.authorization === "string" ? req.headers.authorization : undefined;
  const result = await handleSummary(req.method, authorization, {
    authenticate: token => getAuth(adminApp()).verifyIdToken(token,true),
    loadTasks: async uid => {
      // Admin SDK bypasses rules, so this owner filter is mandatory.
      const snapshot = await getFirestore(adminApp()).collection("tasks").where("userId","==",uid).limit(501).get();
      if (snapshot.size > 500) throw new Error("Too many tasks");
      return snapshot.docs.map(doc => {
        const t = doc.data();
        return {title:String(t.title ?? ""), description:typeof t.description === "string" ? t.description : "",completed:t.completed === true};
      });
    },
    reserveQuota: async uid => {
      const db = getFirestore(adminApp());
      const ref = db.collection("_emailLimits").doc(uid);
      return db.runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        const now = Date.now();
        const day = new Date(now).toISOString().slice(0,10);
        const old = snapshot.data();
        const count = old?.day === day ? Number(old.count ?? 0) : 0;
        if (now - Number(old?.last ?? 0) < 60000 || count >= 5) return false;
        transaction.set(ref, { day, count: count + 1, last: now });
        return true;
      });
    },
    send: async (to, subject, message) => {
      const ses = new SESClient({ region: process.env.AWS_REGION });
      await ses.send(new SendEmailCommand({
        Source: process.env.SES_FROM_EMAIL,
        Destination:{ToAddresses:[to]},
        Message:{Subject:{Data:subject,Charset:"UTF-8"}, Body:{Text:{Data:message,Charset:"UTF-8"}}},
      }));
    },
  });
  if(result.status===429) res.setHeader("Retry-After","60");
  return res.status(result.status).json(result.body);
}
