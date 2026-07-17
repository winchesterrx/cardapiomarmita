import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [userPhone, setUserPhone] = useState(localStorage.getItem('marmita_customer_phone') || '');
  const [userName, setUserName] = useState(localStorage.getItem('marmita_customer_name') || '');
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    if (userPhone) localStorage.setItem('marmita_customer_phone', userPhone);
    else localStorage.removeItem('marmita_customer_phone');
    
    if (userName) localStorage.setItem('marmita_customer_name', userName);
    else localStorage.removeItem('marmita_customer_name');
  }, [userPhone, userName]);

  const fetchOrders = async () => {
    if (!userPhone) return;
    try {
      const { data } = await api.get(`/orders/customer/${userPhone}`);
      setOrders(data);
      
      const active = data.find(o => o.status !== 'entregue' && o.status !== 'cancelado');
      setActiveOrder(active || null);

      // Auto-set username from previous order if missing
      if (data.length > 0 && !userName) {
        const lastOrderName = data[0].customer_name;
        if (lastOrderName) {
          setUserName(lastOrderName);
        }
      }
    } catch (err) {
      console.error('Erro ao buscar pedidos do cliente:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, [userPhone]);

  const loginUser = (phone, name) => {
    setUserPhone(phone);
    if (name) setUserName(name);
  };

  const logoutUser = () => {
    setUserPhone('');
    setUserName('');
    setOrders([]);
    setActiveOrder(null);
  };

  return (
    <UserContext.Provider value={{ userPhone, userName, orders, activeOrder, loginUser, logoutUser, fetchOrders }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
