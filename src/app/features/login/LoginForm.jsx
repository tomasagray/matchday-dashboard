import {useEffect, useState} from "react";
import {refreshCsrfToken, useGetCsrfTokenQuery, useLoginMutation} from "../../slices/api/securityApiSlice";
import {getToastMessage} from "../../utils";
import {toast} from "react-toastify";
import store from "../../store";
import Cookies from "universal-cookie";
import {serverAddressCookie} from "../../constants";
import {SmallSpinner} from "../../components/Spinner";
import {Status, ToggleSwitch} from "../../components/controls/ToggleSwitch";
import {setIsLoggedIn} from "../../slices/securitySlice";


export const LoginForm = () => {

    const cookies = new Cookies()

    // handlers
    const getRememberToggleStatus = (remembered) => {
        return remembered ? Status().Checked :
            isLoggingIn ? Status().Transitioning : Status().Unchecked
    }
    const onUpdateUsername = (e) => setUsername(e.target.value)
    const onUpdatePassword = (e) => setPassword(e.target.value)
    const handleToggleRememberMe = () => {
        if (!isLoggingIn) {
            setIsRemembered(!isRemembered)

            // isRemembered is still not flipped in current state
            setToggleStatus(getRememberToggleStatus(!isRemembered))
        }
    }
    const doLogin = async (e) => {
        // prevent page refresh
        e.preventDefault()

        // login already in progress, calm down...
        if (isLoggingIn) return

        console.log('Attempting login with user:', username, isRemembered)
        await login({username, password, remember: isRemembered ? 'on' : 'off'})

        // get a new CSRF token, since the old, pre-login token is now invalid
        await refreshCsrfToken(store.dispatch)
    }
    const disconnect = () => {
        if (isLoggingIn) return

        cookies.remove(serverAddressCookie)
        window.location.reload()
    }

    // state
    const serverCookie = cookies.get(serverAddressCookie)
    let [username, setUsername] = useState('')
    let [password, setPassword] = useState('')
    let [isRemembered, setIsRemembered] = useState(true)
    let [toggleStatus, setToggleStatus] = useState(Status().Checked)

    // ensure CSRF token is present and fresh
    const {
        isSuccess: isCsrfSuccess,
        isError: isCsrfError,
        error: csrfError
    } = useGetCsrfTokenQuery()

    const [login, {
        isLoading: isLoggingIn,
        isSuccess: isLoginSuccess,
        isError: isLoginError,
        error: loginError
    }] = useLoginMutation()

    useEffect(() => {
        if (isCsrfSuccess)
            console.debug('Login form retrieved CSRF token')

        if (isCsrfError) {
            let msg = 'Error retrieving CSRF token: ' + getToastMessage(csrfError)
            toast.error(msg)
        }

        if (isLoginError) {
            let msg = getToastMessage(loginError);
            toast.error(msg);
        }

        if (isLoginSuccess) {
            toast('Login successful.')
            store.dispatch(setIsLoggedIn(true))
            window.location.assign('/')
        }
    }, [isCsrfSuccess, isCsrfError, csrfError, isLoginError, loginError, isLoginSuccess])

    return (
        <div className={'Login-form-container' + (isLoggingIn ? ' logging-in' : '')}>
            <form onSubmit={doLogin} className="Login-form">
                <label htmlFor="username">Username</label>
                <input type="text" name="username" id="username" autoComplete="username"
                       className={isLoggingIn ? 'logging-in' : ''}
                       value={username}
                       onChange={onUpdateUsername}
                       disabled={isLoggingIn}/>

                <label htmlFor="password">Password</label>
                <input type="password" name="password" id="current-password" autoComplete="current-password"
                       className={isLoggingIn ? 'logging-in' : ''}
                       value={password}
                       onChange={onUpdatePassword}
                       disabled={isLoggingIn}/>

                <div className="Remember-me-container" onClick={handleToggleRememberMe}>
                    <ToggleSwitch onclick={handleToggleRememberMe} status={toggleStatus}/>
                    <span style={{marginLeft: '2rem'}}>Remember me</span>
                </div>

                <button type="submit" className={'Login-button' + (isLoggingIn ? ' logging-in' : '')}>
                    {
                        isLoggingIn ? <SmallSpinner/> : 'Login'
                    }
                </button>
            </form>

            <div className="Reconnect-container">
                <div>
                    Connected to:&nbsp;
                    <span className="Server-address">{serverCookie}</span>
                </div>
                <a onClick={disconnect}>Connect to another server?</a>
            </div>
        </div>
    )
}