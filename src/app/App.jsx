import './style/App.css';
import './style/main.scss';
import React, {useEffect} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {HeaderNav} from './layout/HeaderNav';
import {SideNav} from "./layout/SideNav";
import {ContentStage} from "./layout/ContentStage";
import "react-toastify/dist/ReactToastify.min.css";
import {toast, ToastContainer} from "react-toastify";
import {BackgroundContainer} from "./layout/BackgroundContainer";
import Cookies from "universal-cookie";
import {serverAddressCookie} from "./constants";
import {useSelector} from "react-redux";
import {selectIsLoggedIn} from "./slices/securitySlice";
import {useGetCsrfTokenQuery, useGetCurrentUserQuery} from "./slices/api/securityApiSlice";
import {getToastMessage} from "./utils";


export default function App() {

    const cookies = new Cookies()
    const serverCookie = cookies.get(serverAddressCookie)

    // state
    const navigate = useNavigate()
    let isLoggedIn = useSelector(state => selectIsLoggedIn(state))

    const {
        isSuccess: isTokenSuccess,
        isError: isTokenError,
        error: tokenError
    } = useGetCsrfTokenQuery(null, {skip: !serverCookie})

    const {
        data: userData,
        isSuccess: isUserRetrieved,
        isError: isUserError,
        error: userError,
    } = useGetCurrentUserQuery(null, {skip: !serverCookie})

    const {pathname} = useLocation()

    useEffect(() => {
        // user is logged in
        if (isUserRetrieved) {
            console.log('Logged in as:', userData.name)
            if (pathname === '/login') navigate('/')
        }

        // user is NOT logged in
        if (!serverCookie) navigate('/login')
        if (isUserError) {
            console.log('User not logged in', userError);
            if (pathname !== '/login') navigate('/login')
        }

        if (isTokenSuccess)
            console.debug('Successfully retrieved XSRF token')

        if (isTokenError) {
            let msg = 'Could not retrieve XSRF token: ' + getToastMessage(tokenError)
            toast.error(msg)
        }
    }, [serverCookie, navigate, isTokenSuccess, isTokenError, tokenError, isUserError,
        userError, isUserRetrieved, userData])

    return (
        <div className="App">
            {
                isLoggedIn ?
                    <>
                        <BackgroundContainer/>
                        <HeaderNav/>
                        <SideNav/>
                    </> :
                    null    // hide interface
            }
            <div className="Scroll-wrapper">
                <ContentStage/>
            </div>
            <ToastContainer
                position="bottom-right"
                autoClose={5000}
                hideProgressBar={false}
                rtl={false}
                theme="dark"
                newestOnTop
                closeOnClick
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </div>
    )
}
