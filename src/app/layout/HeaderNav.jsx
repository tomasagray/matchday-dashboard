import {Link} from "react-router-dom";
import React, {useEffect, useState} from "react";
import {FloatingMenu} from "../components/FloatingMenu";
import {MenuItem} from "../components/MenuItem";
import Modal, {Body, Footer, Header} from "../components/Modal";
import {CancelButton} from "../components/controls/CancelButton";
import properties, {serverCookie} from "../properties";
import {StompSessionProvider} from "react-stomp-hooks";
import {VpnControl} from "../features/admin/VpnControl";
import {useSelector} from "react-redux";
import {selectIsLoggedIn, setIsLoggedIn, setUserData} from "../slices/securitySlice";
import store from "../store";
import {useLogoutMutation} from "../slices/api/securityApiSlice";
import {toast} from "react-toastify";
import {getToastMessage} from "../utils";
import {WarningMessage} from "../components/WarningMessage";

export const HeaderNav = () => {

    const LOGO = '/img/logo/logo_64.png'

    const setAdminMenuVisible = (e) => {
        e.preventDefault()
        setIsMenuHidden(false)
    }
    const setAdminMenuHidden = () => setIsMenuHidden(true)
    const onShowLogoutModal = () => {
        setAdminMenuHidden()
        setIsLogoutModalShown(true)
    }
    const onLogout = async () => {
        console.log('Logging out...')
        setIsLogoutModalShown(false)

        await logout()

        store.dispatch(setUserData({}))
        store.dispatch(setIsLoggedIn(false))
        window.location.assign('/login')
    }

    const [logout, {
        isSuccess: isLogoutSuccess,
        isError: isLogoutError,
        error: logoutError
    }] = useLogoutMutation()

    useEffect(() => {
        if (isLogoutSuccess)
            toast('You are now logged out.')

        if (isLogoutError) {
            let msg = 'Error when logging out: ' + getToastMessage(logoutError)
            toast.error(msg)
        }
    }, [isLogoutSuccess, isLogoutError, logoutError]);

    // state
    let [isMenuHidden, setIsMenuHidden] = useState(true)
    let [isLogoutModalShown, setIsLogoutModalShown] = useState(false)
    let isLoggedIn = useSelector(state => selectIsLoggedIn(state))

    return (
        <StompSessionProvider url={properties.websocketUrl} enabled={isLoggedIn}>
            <header className="App-header">
                <nav className="Main-nav">
                    <div className="Home-wrapper">
                        <Link to="/">
                            <button className="Home-button Nav-link">
                                <img src={LOGO} alt="Matchday Dashboard" className="Home-button-img"
                                     id="home-button"/>
                            </button>
                        </Link>
                        <div className="Search-tool">
                            <form>
                                <input type="text" id="q" name="q" maxLength={250}/>
                                <button type="submit">
                                    <img src={'/img/icon/search/search_32.png'} alt={"Search"}/>
                                </button>
                            </form>
                        </div>
                    </div>
                    <div className="Admin-nav-menu-wrapper">
                        <VpnControl/>
                        <ul className="Admin-nav-menu">
                            {/* todo: implement alerts/notifications */}
                            <li style={{display: 'none'}}>
                                <Link to="/alerts">
                                    <button className="Nav-link">
                                        <img src={'/img/icon/alerts/alerts_64.png'} alt="Alerts"/>
                                    </button>
                                </Link>
                            </li>
                            <li>
                                <button onClick={setAdminMenuVisible} className="Nav-link">
                                    <img src={'/img/icon/avatar/avatar_64.png'} alt="User menu"/>
                                </button>
                                <FloatingMenu
                                    className='User-menu-wrapper'
                                    hidden={isMenuHidden}
                                    onClickOutside={setAdminMenuHidden}>
                                    <Link to="/settings">
                                        <MenuItem onClick={setAdminMenuHidden}>Settings</MenuItem>
                                    </Link>
                                    <Link to="/sanity-report">
                                        <MenuItem onClick={setAdminMenuHidden}>Sanity Report</MenuItem>
                                    </Link>
                                    <Link to="/backup">
                                        <MenuItem onClick={setAdminMenuHidden}>Backup</MenuItem>
                                    </Link>
                                    <Link to="/about">
                                        <MenuItem onClick={setAdminMenuHidden}>About</MenuItem>
                                    </Link>
                                    <MenuItem onClick={onShowLogoutModal}>
                                        Sign out
                                    </MenuItem>
                                </FloatingMenu>
                            </li>
                        </ul>
                    </div>
                </nav>
                <Modal show={isLogoutModalShown}>
                    <Header onHide={() => setIsLogoutModalShown(false)}>
                        Sign out?
                    </Header>
                    <Body>
                        <WarningMessage style={{margin: '0 2rem', width: 'revert'}}>
                            <p style={{fontSize: 'medium'}}>
                                You are about to disconnect from<br/>
                                <span style={{color: '#888'}}>{serverCookie}</span>
                            </p>
                        </WarningMessage>
                    </Body>
                    <Footer>
                        <CancelButton onClick={() => setIsLogoutModalShown(false)}/>
                        <button className="Small-button" onClick={onLogout}>
                            Sign out
                        </button>
                    </Footer>
                </Modal>
            </header>
        </StompSessionProvider>
    )
}
