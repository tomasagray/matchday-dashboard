import React, {useState} from "react";
import Cookies from "universal-cookie";
import {ServerConnect} from "./ServerConnect";
import {serverAddressCookie} from "../../constants";
import {Navigate} from "react-router-dom";
import {LoginForm} from "./LoginForm";

export const ConnectionPage = () => {

    const cookies = new Cookies()

    // handlers
    const onConnectToServer = (serverAddress) => {
        cookies.set(serverAddressCookie, serverAddress, {path: '/'})
        setServerCookie(cookies.get(serverAddressCookie))
        window.location.assign('/login')
    }

    // state
    let [serverCookie, setServerCookie] = useState(cookies.get(serverAddressCookie))

    // components
    return (
        <div className="Connection-container">
            <div className="Connection-form-container">
                <img
                    width={512}
                    src={'/img/title/title_1024.png'}
                    alt="Matchday"
                />
                <div className="Connection-form">
                    {
                        serverCookie ?
                            <LoginForm/> :
                            <ServerConnect onConnect={onConnectToServer}/>
                    }
                </div>
            </div>
        </div>
    )
}