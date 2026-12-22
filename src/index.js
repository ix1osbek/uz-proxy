import express from 'express'

const app = express()
app.use(express.json())
const VALID_PROXY_KEY = process.env.PROXY_KEY
const ALLOWED_HOSTS = process.env.ALLOWED_HOSTS
app.get('/health', (req, res) => {
    res.status(200).json({
        ok: true
    })
})

app.post('/api/v1/proxy', (req, res) => {
    const {url, method = 'GET', headers, body} = req.body ?? {}
    const proxyKey = req.get('x-proxy-key')

    if (!proxyKey || proxyKey !== VALID_PROXY_KEY) {
        return res.status(401).json({
            error: 'Unauthorized: Invalid or missing x-proxy-key'
        })
    }
    if (!url || url.length === 0) {
        return res.status(400).json({
            error: 'Url kerak'
        })
    }

    res.status(200).json({
        method,
        url,
        headers,
        body
    })
})


app.listen(process.env.PORT, () => {
    console.log(`Server started`)
})