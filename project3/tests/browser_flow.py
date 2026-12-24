"""Run: py -m pip install playwright; py -m playwright install chromium; py tests/browser_flow.py"""
import os, json, atexit, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
shots=root/'Documentación/capturas'
shots.mkdir(parents=True, exist_ok=True)
url=os.getenv('CHAT_TEST_URL','http://127.0.0.1:39003')
if not os.getenv('CHAT_TEST_URL'):
    subprocess.run(['node','scripts/build.mjs'],cwd=root,check=True)
    server=subprocess.Popen(['node','scripts/dev.mjs'],cwd=root,env={**os.environ,'PORT':'39003','GEMINI_API_KEY':''})
    atexit.register(server.terminate)
    for attempt in range(20):
        try:
            urllib.request.urlopen(url+'/home',timeout=1).close()
            break
        except OSError: time.sleep(.25)
    else: raise RuntimeError('Local server failed to start')
with sync_playwright() as p:
    launch={'args':['--no-sandbox']}
    if os.getenv('CHROMIUM_PATH'): launch['executable_path']=os.environ['CHROMIUM_PATH']
    b=p.chromium.launch(**launch)
    context=b.new_context(viewport={'width':1280,'height':900}, permissions=['clipboard-read','clipboard-write'])
    page=context.new_page()
    requests=[]
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def mock(route):
        data=route.request.post_data_json
        requests.append(data)
        assert set(data)=={'characterId','messages'}
        if data['messages'][-1]['content']=='fail':
            route.fulfill(status=429,content_type='application/json',body=json.dumps({'error':'Rate limit','retryAfterSeconds':8}))
        else:
            route.fulfill(status=200,content_type='application/json',body=json.dumps({'content':[{'type':'text','text':'Test reply: The Force is with you.'}],'stop_reason':'end_turn'}))
    page.route('**/api/chat',mock)
    page.goto(url+'/home')
    expect(page.locator('.character-card')).to_have_count(3)
    for size in [(390,844),(768,1024),(1280,900)]:
        page.set_viewport_size({'width':size[0],'height':size[1]})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=shots/f'home-{size[0]}.png',full_page=True)
    page.locator('[data-character-id=yoda]').focus()
    page.keyboard.press('Enter')
    page.click('#start-chat-btn')
    expect(page).to_have_url(url+'/chat')
    page.locator('#chat-input').fill('Hello')
    page.keyboard.press('Enter')
    expect(page.locator('.message-character')).to_have_count(1)
    expect(page.locator('.message-character')).to_contain_text('Test reply')
    page.locator('#chat-input').fill('What did I say earlier?')
    page.click('#send-btn')
    expect(page.locator('.message-character')).to_have_count(2)
    assert requests[-1]['messages'][0]['content']=='Hello'
    assert requests[-1]['characterId']=='yoda'
    page.screenshot(path=shots/'chat-mocked.png',full_page=True)
    page.reload()
    expect(page.locator('.message-character')).to_have_count(2)
    page.locator('#chat-input').fill('fail')
    page.click('#send-btn')
    expect(page.locator('#error-banner')).to_be_visible()
    page.click('#clear-history-btn')
    expect(page.locator('.message')).to_have_count(0)
    page.click('a[data-link][href="/about"]')
    expect(page).to_have_url(url+'/about')
    page.go_back()
    expect(page).to_have_url(url+'/chat')
    page.go_forward()
    expect(page).to_have_url(url+'/about')
    page.click('#theme-toggle')
    assert page.locator('html').get_attribute('data-theme')=='light'
    assert not errors, errors
    print('PASS: mobile/tablet/desktop, chat history, payload, errors, clear, back/forward, theme.')
    b.close()
