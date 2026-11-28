import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from './Auths/login.jsx';
import Register from './Auths/registerAdmin.jsx';
import Splash from './Auths/splash.jsx';
import SimpleLogin from './Auths/simpleLogin.jsx';
import HomeScreen from './MainWeb/home.jsx';
import WelcomeScreen from './Auths/welcome.jsx'
import JoinCheckUp from './MainWeb/joinCheckUp.jsx';
import CheckupInput from './MainWeb/checkup.jsx';
import AdvicePostCheckup from './MainWeb/advice.jsx';
import HomeAdmin from './AdminConsole/adminHome.jsx';
import CheckUserDetail from './AdminConsole/checkUserData.jsx';
import CreateAccount from './AdminConsole/createAccount.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Splash />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/simple-login',
    element: <SimpleLogin />
  },
  {
    path: '/welcome',
    element: <WelcomeScreen />
  },
  {
    path: '/homescreen/:usertoken',
    element: <HomeScreen />,
  },
  {
    path: '/admin-console/:usertoken',
    element: <HomeAdmin />,
  },
  {
    path: '/admin-console/:usertoken/check-user/:managedUserToken',
    element: <CheckUserDetail />,
  },
  {
    path: '/create-new-account/:usertoken',
    element: <CreateAccount />,
  },
  {
    path: '/checkup',
    element: <CheckupInput />,
  },
  {
    path: '/post-checkup/:usertoken',
    element: <AdvicePostCheckup />
  },
  {
    path: '/join-checkup/:usertoken',
    element: <JoinCheckUp />,
  },
  {
    path: '*',
    element: (
      <main className="not-found">
        <h1 className="not-found__title">Page not found</h1>
      </main>
    ),
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
