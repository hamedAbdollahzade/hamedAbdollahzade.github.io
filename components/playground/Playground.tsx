"use client";

import Link from "next/link";
import {useState} from "react";
import {localePath, PROJECT_REQUEST_PATH, type Locale} from "@/lib/locale";
import {FeaturePicker, useFeatures} from "./Features";
import WatchViewer from "./WatchViewer";
import "./playground.css";

const straps = [
    {fa:"اقیانوسی", en:"Ocean", color:"#117c88"},
    {fa:"عسلی", en:"Cognac", color:"#b86735"},
    {fa:"مشکی", en:"Black", color:"#252932"},
];
const cases = [
    {fa:"فولاد", en:"Steel", color:"#c3d4de", price:2450000},
    {fa:"رزگلد", en:"Rose gold", color:"#e9a47f", price:2950000},
];
const stock = 8;
type Order = {strap:number; finish:number; quantity:number; status:number};

export default function Playground({locale}: {locale: Locale}) {
    const fa = locale === "fa";
    const text = (persian:string,english:string) => fa ? persian : english;
    const count = (n:number) => n.toLocaleString(locale);
    const money = (n:number) => count(n) + text(" تومان"," toman");
    const [strap,setStrap] = useState(0);
    const [finish,setFinish] = useState(0);
    const [quantity,setQuantity] = useState(0);
    const [orders,setOrders] = useState<Order[]>([]);
    const [tracked,setTracked] = useState(0);
    const [admin, setAdmin] = useState(false);
    const selected = useFeatures();
    function switchPanel(showAdmin: boolean, target: string) {
        setAdmin(showAdmin);
        requestAnimationFrame(() => {
            const panel = document.getElementById(target);
            panel?.focus({preventScroll:true});
            panel?.scrollIntoView({block:"nearest"});
        });
    }
    const available = stock - orders.reduce((n,item)=>n+item.quantity,0);
    const sales = orders.map(item=>item.quantity*cases[item.finish].price);
    const revenue = sales.reduce((sum,value)=>sum+value,0);
    const peak = Math.max(1,...sales);
    const status = fa ? ["پرداخت شد","در حال آماده‌سازی","ارسال شد"] : ["Paid","Preparing","Shipped"];
    const variant = (s:number,f:number) => straps[s][locale]+" / "+cases[f][locale];
    const current = orders[tracked];
    const step = quantity ? 1 : !current ? 0 : current.status === 2 ? 3 : 2;
    const price = cases[finish].price;
    const amount = quantity*price;
    function checkout() {
        if(!quantity || quantity>available) return;
        setTracked(orders.length);
        setOrders([...orders,{strap,finish,quantity,status:0}]);
        setQuantity(0);
    }
    function advance(i:number) {
        setTracked(i);
        setOrders(old=>old.map((order,index)=>index===i ? {...order,status:Math.min(order.status+1,2)} : order));
    }
    function reset() {
        switchPanel(false,"shop-customer");
        setQuantity(0);
        setTracked(0);
        setOrders([]);
        setStrap(0);
        setFinish(0);
    }
    return <section className="section lab" id="playground" data-ab-label="WEBINO / LIVE DEMO" aria-labelledby="lab-title">
        <header className="lab-intro">
            <div className="ab-section-eyebrow" dir="ltr">04 / STORE DEMO <span>●</span></div>
            <h2 id="lab-title">{text("فروشگاه رو از دو طرف تجربه کن","Try both sides of a store")}</h2>
            <p>{text("یک ساعت سفارش بده و بعد از پنل مدیریت ارسالش کن. این خرید آزمایشیه و پولی پرداخت نمی‌کنی.","Order a watch, then ship it from the dashboard. This is a simulation. No money changes hands.")}</p>
        </header>
        <ol className="lab-progress" aria-label={text("مراحل دمو","Demo progress")}>
            {(fa ? ["انتخاب محصول","خرید","مدیریت","ارسال"] : ["Choose","Buy","Manage","Ship"]).map((label,i)=>
                <li key={label} aria-current={step===i ? "step" : undefined} data-done={step>i || step===3}>
                    {step>i || step===3 ? "✓" : count(i+1)} {label}
                </li>)}
        </ol>
        <div className="lab-switch" role="group" aria-label={text("نمای فروشگاه","Store view")}>
            <button type="button" aria-pressed={!admin} aria-controls="shop-customer" onClick={()=>setAdmin(false)}>{text("مشتری","Customer")}</button>
            <button type="button" aria-pressed={admin} aria-controls="shop-admin" onClick={()=>setAdmin(true)}>{text("مدیریت","Dashboard")}</button>
        </div>
        <div className="lab-grid" data-admin={admin}>
            <article className="shop-panel" id="shop-customer" tabIndex={-1}>
                <header className="lab-line"><h3>{text("ویترین مشتری","Storefront")}</h3><span dir="ltr">STUDIO / 01</span></header>
                <WatchViewer fa={fa} color={straps[strap].color} finish={cases[finish].color}/>
                <div className="lab-line"><strong>{text("ساعت استودیو","Studio watch")}</strong><b>{money(price)}</b></div>
                <div className="lab-options" role="group" aria-label={text("رنگ بند","Strap color")}>
                    {straps.map((item,i)=><button key={item.en} aria-pressed={i===strap} onClick={()=>setStrap(i)}>
                        <i style={{background:item.color}}/>{item[locale]}</button>)}
                </div>
                <div className="lab-options" role="group" aria-label={text("جنس قاب","Case material")}>
                    {cases.map((item,i)=><button key={item.en} aria-pressed={i===finish} onClick={()=>setFinish(i)}>
                        <i style={{background:item.color}}/>{item[locale]}</button>)}
                </div>
                {quantity ? <>
                    <div className="lab-line">
                        <div className="lab-options" dir="ltr">
                            <button onClick={()=>setQuantity(quantity-1)} aria-label={text("کاهش تعداد","Decrease quantity")}>−</button>
                            <strong>{count(quantity)}</strong>
                            <button disabled={quantity>=available} onClick={()=>setQuantity(quantity+1)} aria-label={text("افزایش تعداد","Increase quantity")}>+</button>
                        </div>
                        <strong>{money(amount)}</strong>
                    </div>
                    <small>{text("در سبد خرید","In cart")} · {variant(strap,finish)}</small>
                    <button className="lab-action" onClick={checkout}>{text("پرداخت آزمایشی","Simulate payment")}</button>
                </> : <button className={current ? "lab-repeat" : "lab-action"} disabled={!available} onClick={()=>setQuantity(1)}>
                    {!available ? text("ناموجود","Sold out") : current ? text("خرید دوباره","Buy again") : text("افزودن به سبد خرید","Add to cart")}</button>}
                <div role="status" className="lab-tracker" id="shop-tracking" tabIndex={-1}>
                    {current && <>
                        {orders.length>1 && <div className="lab-options">
                            {orders.map((_,i)=><button key={i} aria-pressed={tracked===i} onClick={()=>setTracked(i)}>#{count(i+1)}</button>)}
                        </div>}
                        <div className="lab-line"><strong>{text("سفارش","Order")} #{count(tracked+1)}</strong><b>{status[current.status]}</b></div>
                        <small>{count(current.quantity)} × {variant(current.strap,current.finish)}</small>
                        <progress value={current.status+1} max={3} aria-label={text("وضعیت سفارش","Order status")}/>
                        <small>{current.status===2 ? text("ساعتت ارسال شد.","Your watch is on its way.") : text("وضعیت سفارش رو در پنل مدیریت تغییر بده.","Update the status in the dashboard.")}</small>
                    </>}
                </div>
                {(!quantity && current && current.status<2) && <button className="lab-action lab-jump" onClick={()=>switchPanel(true,"shop-admin")}>{text("مشاهدهٔ پنل مدیریت","View dashboard")} ↗</button>}
            </article>
            <article className="shop-panel" id="shop-admin" tabIndex={-1}>
                <header className="lab-line"><h3>{text("پنل مدیریت","Dashboard")}</h3>
                    <button onClick={reset} disabled={!orders.length&&!quantity&&!strap&&!finish}>{text("شروع دوباره","Restart")}</button>
                </header>
                <div className="lab-stats" aria-live="polite">
                    <div><small>{text("فروش کل","Total sales")}</small><strong key={revenue}>{money(revenue)}</strong></div>
                    <div><small>{text("موجودی","In stock")}</small><strong dir="ltr">{count(available)} / {count(stock)}</strong></div>
                </div>
                <div className="lab-chart">
                    <div className="lab-line"><strong>{text("فروش به تفکیک سفارش","Sales by order")}</strong><small>{count(orders.length)} {text("سفارش",orders.length===1?"order":"orders")}</small></div>
                    <div className="lab-bars" dir="ltr">
                        {Array.from({length:stock},(_,i)=>{
                            const value=sales[i] ?? 0;
                            return <button key={i} disabled={!value} aria-pressed={!!value && tracked===i}
                                aria-label={text("سفارش","Order")+" "+count(i+1)+" · "+money(value)} onClick={()=>setTracked(i)}>
                                <i style={{height:value/peak*100+"%"}}/><small>{count(i+1)}</small>
                            </button>;
                        })}
                    </div>
                    {current && <small aria-live="polite">{text("سفارش","Order")} #{count(tracked+1)} · {money(sales[tracked])} · {status[current.status]}</small>}
                </div>
                <div className="lab-live" role="status">
                    <strong>{text("سبد فعال","Live cart")} · {count(quantity)}</strong>
                    <p>{quantity ? count(quantity)+" × "+variant(strap,finish)+" · "+money(amount) :
                        text("سبد مشتری خالی است.","The customer’s cart is empty.")}</p>
                </div>
                {!orders.length && <p className="lab-empty">{text("بعد از پرداخت آزمایشی، سفارش رو اینجا آماده و ارسال کن.","After checkout, prepare and ship the new order here.")}</p>}
                <div className="lab-orders">
                    {orders.map((order,i)=><div className="lab-order" key={i} data-tracked={tracked===i}>
                        <div className="lab-line"><strong>#{count(i+1)} · {count(order.quantity)} × {variant(order.strap,order.finish)}</strong>
                            <small>{status[order.status]}</small></div>
                        <div className="lab-line"><span>{money(order.quantity*cases[order.finish].price)}</span>
                            {order.status<2 && <button onClick={()=>advance(i)}>{order.status===0 ? text("آماده‌سازی","Prepare") : text("ارسال سفارش","Ship order")}</button>}
                        </div>
                    </div>).reverse()}
                </div>
                {current && <button className="lab-jump" onClick={()=>switchPanel(false,"shop-tracking")}>{text("پیگیری از سمت مشتری","Track as customer")} ↗</button>}
            </article>
        </div>
        <div className="shop-panel">
            {step===3 && <div role="status" className="lab-success">
                <h3>{text("✓ سفارش آزمایشی ارسال شد","✓ Demo order shipped")}</h3>
                <p>{text("برای فروشگاه خودت چه امکاناتی می‌خواهی؟","Which features would you like for your store?")}</p>
            </div>}
            <FeaturePicker locale={locale}/>
            <Link className="lab-action" href={localePath(locale,PROJECT_REQUEST_PATH) + (step===3 || selected.length ? "?type=store" : "")}>
                {step===3 ? text("درخواست طراحی فروشگاه","Request an online store") : selected.length ? text("درخواست پروژه با این امکانات","Request a project with these features") : text("درخواست پروژه","Request a project")} ↗
            </Link>
        </div>
    </section>;
}
