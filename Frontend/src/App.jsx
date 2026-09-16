import React, { Children, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Login from './components/Login'
import Signup from './components/Signup'
import Income from './pages/Income'
import Expense from './pages/Expense'
import Profile from './pages/Profile'


const API_URL ="http://localhost:4000";

// to get transaction form localstoraage
const getTransactionFromStorage = () =>{
  const saved = localStorage.getItem("transaction");
  return saved ? JSON.parse(saved) : [];
};

// to protect the routes
const ProtectedRoutes = ({user, children}) => {
  const localToken = localStorage.getItem("token");
  const sessionToken = sessionStorage.getItem("token");
  const hasToken = localToken || sessionToken;

  if(!user || !hasToken){
    return <Navigate to="/login" replace />;
  }
  return children;
};

// to scroll to top when page getss reload or new page is visited
const ScrollToTop = () =>{
  const locatoin = useLocation();
  useEffect(()=>{
    window.scrollTo({ top:0, left: 0, behavior: "auto"});
  },[locatoin.pathname]);
  return null;
};


const App = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [transaction, setTransaction] = useState([]);
  const [isLoading,setIsLoading] = useState(true);
  const navigate = useNavigate();
  
  {/* to save the token in local storage */}

   const persistAuth = (userObj, tokenStr, remember = false) => {
    try {
      if (remember) {
        if (userObj) localStorage.setItem("user", JSON.stringify(userObj));
        if (tokenStr) localStorage.setItem("token", tokenStr);
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");
      } else {
        if (userObj) sessionStorage.setItem("user", JSON.stringify(userObj));
        if (tokenStr) sessionStorage.setItem("token", tokenStr);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
      setUser(userObj || null);
      setToken(tokenStr || null);
    } catch (err) {
      console.error("persistAuth error:", err);
    }
  };

  const clearAuth=()=>{
    try{
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("token");
    }
    catch(err){
      console.log("clearAuth error: ", err);
    }
    setUser(null);
    setToken(null);
  }

  // to update user data both in state and storage
  const updateUserData = (updateUser) =>{
    setUser(updateUser);
    const localToken = localStorage.getItem("token");
    const sessionToken = sessionStorage.getItem("token");

    if(localToken){
      localStorage.setItem("user", JSON.stringify(updateUser));
    }
    else if(sessionToken){
      sessionStorage.setItem("user", JSON.stringify(updateUser));
    }
  }

  // try to load user with token when mounted
  useEffect(()=>{
    (async()=>{
      try {
        const localUserRow = localStorage.getItem("user");
        const sessionUserRow = sessionStorage.getItem("user");
        const localToken = localStorage.getItem("token");
        const sessionToken = sessionStorage.getItem("token");

        const storedUser = localUserRow ? JSON.parse(localUserRow) : sessionUserRow ? JSON.parse(sessionUserRow) : null;
        const storedToken = localToken || sessionToken || null;

        const toekenFromLocal = !!localToken;

        if(storedUser){
          setUser(storedUser);
          setToken(storedToken);
          setIsLoading(false);
          return ;
        }
        if(storedToken){
          try {
            const res = await axios.get(`${API_URL}/api/user/me`, {
              headers: { Authorization: `Bearer ${storedToken}`}
            });
            const profile = res.data;
            persistAuth(profile, storedToken, toekenFromLocal);
          } 
          catch (fetchErr) {
            console.warn("Could not fetch profile with the stored token:", fetchErr);
            clearAuth();
          }
        }
      } catch (error) {
        console.error("error bootstrapping auth:", err);
      }
      finally{
        setIsLoading(false);
        try {
          setTransaction(getTransactionFromStorage());
        } catch (txErr) {
          console.error("Error loading transactios:", txErr);
        }
      }
    })();
  },[]);

  useEffect(()=>{
    try {
      localStorage.setItem("transaction", JSON.stringify(transaction));
    } catch (error) {
      console.error("error saving transaction:", err);
    }
  }, [transaction]);

  const handleLogin = (userData, remember= false, tokenFormApi = null) => {
    persistAuth(userData, tokenFormApi, remember);
    navigate("/");
  };

  const handleSignup = (userData, remember= false, tokenFormApi = null) => {
    persistAuth(userData, tokenFormApi, remember);
    navigate("/");
  };

  const handleLogout = ()=>{
    clearAuth();
    navigate("/login");
  };

  // transaction helpers
  const addTransaction = (newTransaction) =>
    setTransaction((p) => [newTransaction, ...p]);
  const editTransaction = (id, updatedTransaction) =>
    setTransaction((p) =>
      p.map((t) => (t.id === id ? { ...updatedTransaction, id } : t)),
    );
  const deleteTransaction = (id) =>
    setTransaction((p) => p.filter((t) => t.id !== id));
  const refreshTransactions = () =>
    setTransaction(getTransactionFromStorage());


  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ScrollToTop/>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />}/>
        <Route path="/signup" element={<Signup onSignup={handleSignup}/>}/>
        <Route 
          element={
            <ProtectedRoutes user={user}>
              <Layout user={user}
                onLogout={handleLogout} 
                transaction={transaction} 
                addTransaction={addTransaction} 
                editTransaction={editTransaction} 
                deleteTransaction={deleteTransaction} 
                refreshTransactions={refreshTransactions}
              />
            </ProtectedRoutes>
          }>
          <Route path="/" element={<Dashboard/>} 
            transaction={transaction} 
            addTransaction={addTransaction} 
            editTransaction={editTransaction} 
            deleteTransaction={deleteTransaction} 
            refreshTransactions={refreshTransactions}
          />

          <Route 
            path='/income' 
            element={
              <Income
                transaction={transaction} 
                addTransaction={addTransaction} 
                editTransaction={editTransaction} 
                deleteTransaction={deleteTransaction} 
                refreshTransactions={refreshTransactions}
              />
            }
          />


          <Route 
            path='/expense' 
            element={
              <Expense
                transaction={transaction} 
                addTransaction={addTransaction} 
                editTransaction={editTransaction} 
                deleteTransaction={deleteTransaction} 
                refreshTransactions={refreshTransactions}
              />
            }
          />


          <Route path='/profile' 
            element={
              <Profile
              user={user}
              onUpdateProfile = {updateUserData}
              onLogout = {handleLogout}
              />
            }
          />
        </Route>

        <Route path='*' element={<Navigate to= {user ? '/' : 'login'} replace/>}
        />
      </Routes>
    </>
  )
}

export default App
