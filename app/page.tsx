          </aside>
        </div>
      )}

      {checkout && (
        <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCheckout(false); }}>
          <div className="checkout-modal">
            <div className="drawer-head">
              <div><h2>{t.confirmOrder}</h2><small>{t.contactAndMethod}</small></div>
              <button onClick={() => setCheckout(false)} aria-label={lang === 'zh' ? '关闭' : lang === 'en' ? 'Close' : 'إغلاق'}><X /></button>
            </div>
            <form onSubmit={submitOrder}>
              <div className="method-choice">
                <button type="button" className={method === 'delivery' ? 'chosen' : ''} onClick={() => setMethod('delivery')}><Truck />{t.homeDelivery}</button>
                <button type="button" className={method === 'pickup' ? 'chosen' : ''} onClick={() => setMethod('pickup')}><Store />{t.storePickup}</button>
              </div>
              <label>
                {t.customerName}
                <input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder={t.enterName} />
              </label>
              <label>
                {t.jordanPhone}
                <input required value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder={t.phoneExample} />
              </label>
              {method === 'delivery' && (
                <label>
                  {t.deliveryAddress}
                  <input required value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder={t.addressExample} />
                </label>
              )}
              <div className="modal-total"><span>{t.subtotal}</span><b>{money(subtotal)}</b></div>
              <button className="primary full" type="submit">{t.submitOrder}</button>
              {notice && <p className="notice">{notice}</p>}
            </form>
          </div>
        </div>
      )}

      <button className="floating-cart" onClick={() => setCartOpen(true)}>
        <ShoppingCart /><span>{t.cart}</span><b>{count}</b>
      </button>
    </main>
  );
}
