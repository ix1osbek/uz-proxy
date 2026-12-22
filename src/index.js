import express from 'express'
import axios from "axios"
import https from 'node:https'
import fs from 'node:fs'


const app = express()
app.use(express.json())
const VALID_PROXY_KEY = process.env.PROXY_KEY
const ALLOWED_HOSTS = process.env.ALLOWED_HOSTS
const hosts = ALLOWED_HOSTS.split(',')
app.get('/health', (req, res) => {
    res.status(200).json({
        ok: true
    })
})

app.post('/api/v1/proxy', async (req, res) => {
    const {url, method = 'GET', headers, body} = req.body ?? {}
    const proxyKey = req.get('x-proxy-key')
    res.set('X-Proxy-Error', '1')

    if (!proxyKey || proxyKey !== VALID_PROXY_KEY) {
        return res.status(401).json({
            error: 'Unauthorized: Invalid or missing x-proxy-key'
        })
    }
    if (!url || url.length === 0) {
        return res.status(400).json({
            error: 'Url not found'
        })
    }
    let target
    try {
        target = new URL(url)
    } catch (e) {
        return res.status(400).json({
            error: 'url is invalid '
        })
    }

    if (target.protocol !== 'https:') {
        return res.status(403).json({
            error: 'only https'
        })
    }

    if (!hosts.includes(target.host)) {
        return res.status(403).json({
            error: 'host not permitted'
        })
    }


    try {
        const response = await axios({
            url: url,
            method,
            headers,
            data: body,
            timeout: 20000,
            maxRedirects: 0,
            validateStatus: () => true
        })
        res.removeHeader('X-Proxy-Error')
        const headerNames = ['set-cookie', 'x-flow-id', 'content-type']

        for (const name of headerNames) {
            if (response.headers[name]) {
                res.set(name, response.headers[name])
            }
        }
        res.status(response.status).send(response.data)
    } catch (e) {
        console.error(e.code, e.message)
        res.status(502).json({
            error: 'not connect to the site',
            code: e.code
        })
    }
})


const options = {
    key: fs.readFileSync('certs/key.pem'),
    cert: fs.readFileSync('certs/cert.pem')
}

https.createServer(options, app).listen(process.env.PORT, () => {
    console.log(`Server started`)
})