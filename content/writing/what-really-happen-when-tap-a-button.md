---
title: What Really Happens When You Tap a Button?
type: article
date: 2026-12-26
summary: Behind every app is a system of parts working together. A plain-English tour, from Day 2 of Programming in the Age of AI.
tags: software, systems, beginners
---

Have you ever pressed play on Netflix and wondered what actually happens before the video starts? Or sent a WhatsApp message and thought, how on earth did that get to my friend's phone?

Hi there, I'm Priime. This article is about exactly that. It comes from Day 2 of my webinar series, Programming in the Age of AI, where we looked at how an app is really put together behind the screen.

Here's the idea in one line: the simpler an app feels to use, the more engineering is usually hidden behind it. Let me show you what I mean.

One quick note first. I'll use Netflix and WhatsApp as examples because everyone knows them, but what I'm describing is a simplified teaching model of how apps work in general. I don't know the private details of how those companies built their systems, and I won't pretend to.

## An app is a team, not one piece of code

When you open Netflix, it feels like one thing: you browse, you search, you pick something and you press play. But no single piece of code does all of that. Different parts each have their own job, and they work together. That's what we call a software system.

A restaurant makes it easy to picture:

- **The frontend** is the dining room, the part you see and touch. On Netflix that's the posters, the search bar and the play button.
- **The backend** is the kitchen. It does the work behind the scenes: it receives your request, applies the rules and decides what to send back.
- **The database** is the pantry and the recipe book. It's where the app remembers things, like your account, your watch history and information about every title.
- **The API** is the waiter and the menu: an agreed way for the dining room to ask the kitchen for something, so orders don't travel by magic.
- **Infrastructure** is the building, the electricity and the water: the servers, networks and cloud services that give everything else somewhere to run.

![A row of four boxes with arrows both ways between them: the frontend is the dining room, the API is the waiter and menu, the backend is the kitchen and the database is the pantry and recipe book. A wide box underneath says infrastructure is the building, electricity and water everything runs on.](/illustrations/restaurant-software-parts.svg "An app is like a restaurant: each part has its own job.")

None of these delivers the whole experience alone. If the dining room looks lovely but the kitchen is shut, you still can't eat. Parts can work perfectly while the experience is still broken, and that's what makes it a system.

## Following one request

Let's follow one tiny action all the way through. You open Netflix, type "Stranger Things" into the search bar and press enter.

1. **Your app, the frontend, turns what you typed into a request** and sends it over the internet. Your phone doesn't hold Netflix's whole catalogue, so it has to ask for what it needs. Your phone is the client, and the system answering is the server.
2. **The request arrives at the system's front door.** It checks who's asking, for example that you're a logged-in subscriber, and works out which part should deal with a search.
3. **It goes through an API.** Remember, that's an agreed way of asking. For a search, the agreement is roughly: send me the words to look for, and I'll send back a list of matching titles. Your app doesn't need to know how search works inside. It only needs to ask in the agreed way.
4. **The backend does the work.** It looks for matching titles, and to do that it asks the database.
5. **The answer goes back** along the same route. That's the response.
6. **Your frontend shows you the results.**

![A row of five boxes: your phone, the front door, the API, the backend and the database. Numbered arrows 1 to 4 carry the request from left to right, and arrows 5 and 6 carry the answer back along the bottom to your phone.](/illustrations/follow-a-search-request.svg "One search, from your tap to the results on your screen.")

All of that usually happens in a fraction of a second. A request goes out, work happens in the middle, and a response comes back. That pattern sits underneath almost everything you use online.

## Your turn: a WhatsApp message

Try this before you read on. You send a friend, "Are you coming tonight?" What has to happen between you pressing send and your friend reading it? Use the parts above.

Here's one simplified version. Your app sends the message over the internet to WhatsApp's servers. The system checks who you are and who the message is for. The backend decides what to do: if your friend's phone is reachable, it passes the message along, and if not, it holds on to it until it is. Then the message is delivered and appears in your friend's app, and confirmations travel back so your app can show that it was sent and delivered.

Notice that something has to remember the message while your friend's phone is switched off. That brings us to memory. (And again, this is a simplified model, not a description of how WhatsApp is actually built.)

## Where information lives

A program holds information in its working memory while it runs. That's fast, but temporary. Anything that has to survive, like accounts, orders and messages, goes into persistent storage, most often a database. A database is good at careful bookkeeping. Remember the ATM from the last article? When you withdraw money, updating your balance has to happen exactly once.

Big files are different. Photos, voice notes and videos are too large to sit comfortably next to your account details, so systems keep them in separate storage, and the database just records what each file is and where to find it. Think of a library: the database is the catalogue, and the file storage is the shelves.

Then there's caching. If thousands of people ask for the same thing again and again, like the poster of a popular show, it's wasteful to go back to the original every time. A cache keeps a ready copy close by, so it can be fetched quickly. It's like keeping notes on your desk instead of walking to the library each time.

There's a catch, though: a copy can go out of date. Which of these would you accept being a little behind: your bank balance, the number of likes on a post, or the price at checkout? A like count can lag for a moment. Your balance and your checkout price can't. Deciding what may be copied, and for how long, is a judgment about the problem, not just a technical setting.

## What changes when more people arrive

An app that works perfectly for 100 people might struggle with 10,000 and fall over at a million. More people means more requests and more demand on every part. Think of the day a hugely popular series is released.

Engineers can respond in two ways. Vertical scaling means giving one machine more power, like upgrading a computer. Horizontal scaling means adding more machines and sharing the work, like a shop hiring more cashiers when the queue grows.

With several machines, something has to decide which one handles each request. That's a load balancer. Picture a supermarket with several checkouts and a supervisor sending each customer to a free one. It can also steer traffic away from a machine that isn't working properly.

![Many users send requests to a load balancer, which shares them across three servers. All three servers ask one database, which is marked as the next bottleneck. A note says a cache keeps popular answers ready so the database is asked less often.](/illustrations/more-users-load-balancer.svg "A load balancer shares the work, and the next bottleneck appears.")

But fixing one limit just reveals the next. If all those machines keep asking the same database for the same information, the database becomes the bottleneck. That's one reason caching matters, and why engineers keep asking, "where is the next bottleneck?"

Two more ideas appear as a system grows. The first is splitting a big application into smaller services, each with one job, like accounts, search and recommendations. That makes each part easier to change and scale on its own, but it adds more communication, more to monitor and more places for something to fail, and a small app may not need it at all. The second is doing some work in the background. When you place an online order, you don't want to stare at a loading screen while the system emails you, tells the warehouse and updates the stock. Tasks like that can wait in a queue until the right part is ready for them, like orders pinned up in a kitchen.

## When things go wrong

Every real system fails sometimes: a server stops, a database becomes unavailable, a connection drops. The question isn't whether, but what happens when it does.

Engineers plan for this with redundancy, which means keeping extra resources ready so nothing depends on a single copy, and with fault tolerance, which means the system keeps working, perhaps with fewer features, when a part fails. If Netflix's recommendations stopped working, you'd still want to search and press play. The experience is reduced, not broken.

And because a system has dozens of parts, engineers need to see what's going on inside it. That's monitoring: tracking how many requests arrive, how long they take and how many fail. Logs are a diary of what happened, metrics are numbers measured over time, and traces follow a single request through the parts to show where it slowed down or broke.

## Why this matters, even when AI writes the code

Suppose you ask an AI to build a food-ordering app. Your request gets much better once you can name the parts. What do people see? What rules sit behind it? What must the app remember? Where does it run? What happens when something breaks, or when a lot of people arrive?

You can build a feature that works perfectly on your laptop and still not be ready for thousands of users. Someone has to think about where information is stored, how requests are handled, how the parts talk to each other, and what happens under heavy use. That's engineering beyond writing code, and AI doesn't take that responsibility off you.

Next in the series, we take a Netflix-style design apart piece by piece, starting with the questions an engineer asks before drawing anything. Thanks for reading, and I'll see you in the next one.
