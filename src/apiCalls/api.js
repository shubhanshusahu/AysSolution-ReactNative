import axios from "axios"
import { BaseUrl } from "../data"

const requestUrl = (route) => `${BaseUrl.replace(/\/+$/, '')}/${route.replace(/^\/+/, '')}`

export const PostReq = async (route, data, msg = '', doSomething = () => { }) => {
    let result = await axios.post(requestUrl(route), data)
        .then(res => {
            // console.warn('Post requ wardn..',res)
            result = res
            if (msg){
                alert(msg)
            }

            if (res.data.length > 0)
                doSomething(res.data)
            // alert(msg)
            return res
        })
        .catch(e => {
            console.warn(e)
        })

    return result
}
export const GetReq = async (route) => {
    try {
        let list = await axios.get(requestUrl(route))
        // console.log(list)
        return list;
    }
    catch (e) {
        console.warn(e)
    }
}
export const PutReq = async (route, data, msg = '', doSomething = () => { }) => {
    let result = await axios.put(requestUrl(route), data)
        .then(res => {
            result = res
            if (msg != '')
                alert(msg)
            if (res.data.length > 0)
                doSomething(res.data)
            return res
        })
        .catch(e => {
            console.warn(e)
        })
    return result
}


export const DeleteReq = async (route, msg = '') => {
    let result = await axios.delete(requestUrl(route))
        .then(res => {
            result = res
            if (msg) {
                alert(msg)
            }
            return res
        })
        .catch(e => {
            console.warn(e)
        })

    return result
}