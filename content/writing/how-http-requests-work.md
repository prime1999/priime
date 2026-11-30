---
title: How an HTTP request really works
type: article
date: 2026-10-27
summary: From typing a URL to seeing a page: DNS, connection, request, response and what each step costs.
tags: networking, web
---

Type a web address and a page appears. Between those two moments, about five things happen. Understanding them makes you better at debugging almost everything.

## 1. DNS: finding the address

Your device asks a resolver for the IP address behind the name. The answer is cached, so most lookups are instant.

## 2. The connection

Your browser opens a TCP connection, then agrees on encryption with TLS. This costs round trips, which is why servers close to you feel faster.

## 3. The request

```http
GET /writing HTTP/1.1
Host: priime-space.vercel.app
Accept: text/html
```

The method says what you want. The headers describe who is asking and what they can read.

## 4. The response

The server answers with a status code, headers and a body. `200` means success, `404` means not found, `500` means the server made a mistake.

## 5. Rendering

The browser reads the HTML, discovers more files, and requests those too.

## Try it yourself

Open your browser's network tab and reload this page. Every row is one request, and now you know what each one cost.
