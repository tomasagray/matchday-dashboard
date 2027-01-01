// Application properties
import Cookies from "universal-cookie";
import {serverAddressCookie} from "./constants";

const version = import.meta.env.VITE_APP_VERSION
const minimumServerVersion = '0.4.0'
const apiVersion = 'v1'
const websocketUrl = '/ws/stomp'

export const serverCookie = new Cookies().get(serverAddressCookie)

const printHeader = _ => {
    if (!serverCookie) return

    console.log(
        ' ---\n',
        `Ⓜ Matchday Dashboard v${version} © Tomás Gray\n`,
        `Connected to: ${serverCookie} \n`,
        '[note] minimum requirements:\n',
        `  ⦿ server version: ${minimumServerVersion}\n`,
        `  ⦿ API version: ${apiVersion}\n`,
        '---'
    )
}

export const properties = {
    version,
    minimumServerVersion,
    primaryColor: '#6e86ff',
    baseUrl: serverCookie,
    websocketUrl: `${serverCookie}${websocketUrl}`,
}

export default properties

printHeader()