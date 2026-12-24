import {render,screen,fireEvent,waitFor} from '@testing-library/react'
import {it,expect,vi} from 'vitest'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import Checkout from '../src/pages/cart/Checkout'
const mocks=vi.hoisted(()=>({clear:vi.fn(),reload:vi.fn(async()=>{}),create:vi.fn(),items:[{id:'p1',name:'Item',price:12,imageUrl:'https://example.com',quantity:2}]}))
vi.mock('../src/contexts/AuthContext',()=>({useAuth:()=>({user:{uid:'owner'}})}))
vi.mock('../src/contexts/CartContext',()=>({useCart:()=>({items:mocks.items,total:24,loading:false,clearCart:mocks.clear})}))
vi.mock('../src/contexts/OrdersContext',()=>({useOrdersContext:()=>({reloadOrders:mocks.reload})}))
vi.mock('../src/services/orders/orders.service',()=>({createOrder:mocks.create}))
it('confirms simulated purchase and clears cart only after success',async()=>{
 mocks.create.mockResolvedValue({id:'o1',userId:'owner',total:24})
 render(<MemoryRouter initialEntries={['/checkout']}><Routes><Route path="/checkout" element={<Checkout/>}/><Route path="/checkout/confirmation" element={<p>Confirmed</p>}/></Routes></MemoryRouter>)
 fireEvent.click(screen.getByRole('button',{name:'Confirm Order'}))
 expect(await screen.findByText('Confirmed')).toBeInTheDocument()
 expect(mocks.clear).toHaveBeenCalledOnce()
 expect(mocks.create).toHaveBeenCalledWith('owner',mocks.items,expect.any(String))
})
it('keeps cart if stock check rejects the order',async()=>{
 mocks.clear.mockClear();mocks.create.mockRejectedValue(new Error('Insufficient stock for item'))
 render(<MemoryRouter initialEntries={['/checkout']}><Routes><Route path="/checkout" element={<Checkout/>}/></Routes></MemoryRouter>)
 fireEvent.click(screen.getByRole('button',{name:'Confirm Order'}))
 await waitFor(()=>expect(screen.getByText('Insufficient stock for item')).toBeInTheDocument())
 expect(mocks.clear).not.toHaveBeenCalled()
})
