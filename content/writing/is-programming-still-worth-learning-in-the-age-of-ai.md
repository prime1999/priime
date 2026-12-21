---
title: Is Programming Still Worth Learning in the Age of AI?
type: article
date: 2026-12-20
summary: AI makes starting easier, and it makes understanding what you build more valuable. Notes from Day 1 of Programming in the Age of AI.
tags: programming, ai, learning
---

Yes. AI has made it easier to start programming, and it has made understanding what you are building more valuable, not less. That was the idea at the centre of Day 1 of Programming in the Age of AI, a three-day webinar series organised by Priime. This article shares the main points.

## What AI changes, and what it doesn't

AI coding tools such as Google Antigravity and Claude Code can now inspect a project, edit files, run commands and test what they have built. Ask one to build an e-commerce application and it will make real progress. For learners, that is good news: you can build something real sooner than ever before.

But someone still has to decide what the shop should sell, how checkout should behave, what happens when a payment fails, and whether the finished product can be trusted with customers' money. AI can help with every one of those steps. Deciding, judging and being accountable stay with the person.

I don't rest that argument on what AI can't do today, because that changes quickly. I rest it on what stays human: deciding what should be built, judging whether it is right, and answering for it when it isn't.

## Five ways people contribute to building software

I came across [a post on X](https://x.com/bcherny/status/2071379474277613732) by Boris Cherny, who leads Claude Code at Anthropic, that shows how much building software involves beyond typing code. Looking at his own team, he described five archetypes, or kinds of contribution:

- **Prototyper:** comes up with new ideas and tries many of them, most of which never ship.
- **Builder:** quickly turns a prototype or idea into a production-grade product or infrastructure.
- **Sweeper:** cleans up the interface, simplifies code and systems, removes what isn't needed and improves performance.
- **Grower:** takes a product that has been built and keeps improving it so it fits its market better.
- **Maintainer:** owns a mature system and keeps it secure, reliable, fast and efficient as it scales.

These are not job titles. His point is that they cut across them: some designers act like prototypers, some engineers like sweepers, and most people cover two or three. Which ones a team needs also depends on the stage of the product.

AI can help with many of these tasks, and that is good news for beginners, because you can start by prototyping and grow into the other roles. But each one still involves understanding the product, making decisions and owning the outcome. Someone can use AI to prototype an idea in an afternoon. Who turns it into something people can depend on, keeps it simple, improves it over time and keeps it secure as more people use it?

*Summarised from Boris Cherny's post and [Inc.'s report on it](https://www.inc.com/ashley-couto/claude-code-startup-needs-employee-archetypes/91370409).*

## Programming starts with precise instructions

Ask someone to make you a cup of tea and they will fill in the gaps: boil water, find a cup, add the tea. But even a capable assistant has to guess. Strong or weak? Milk? Sugar? When nobody says, the result depends on guesses.

A traditional machine can't guess at all. It needs every action, every material and the order spelled out. Even with AI tools that can fill in gaps, you only get what you wanted if your instructions, or your review of the result, were precise enough.

That is the core of programming: translating an intended outcome into instructions a computer can execute. Every program has three parts. Input is the information it receives, such as your username and password. Processing is what it does with that information, such as checking the details are valid. Output is the result, such as a successful login or an error message.

## Programming is problem-solving

Imagine a bank asks you to build software that lets customers withdraw money from ATMs. Before writing a line of code, there is a lot to understand. Four ideas show how programmers think.

**Break the problem into smaller problems.** A withdrawal sounds like one action, but it is several:

1. The customer inserts their card.
2. The system requests and verifies the PIN.
3. The customer enters the amount.
4. The system checks the account balance.
5. The system checks the ATM's cash and the withdrawal rules.
6. The transaction is authorised and the account is updated.
7. The ATM dispenses cash and provides confirmation.

This is called problem decomposition. It is also how you give an AI a request it can do well.

**Decide what happens under different conditions.** What if the PIN is wrong? What if the PIN is right but the balance is too low? What if the balance is fine but the ATM is out of cash? Programmers write rules that say what happens in each case. A program follows different paths depending on whether a condition is met.

**Repeat, with limits.** If someone enters the wrong PIN, the system might allow another attempt, but not forever. Repeating an action until a condition is met or a limit is reached is what a loop does.

**Plan for what could go wrong.** The network can go down. The cash dispenser can fail. The system can authorise a withdrawal but not dispense the cash, or dispense the cash but fail to record the transaction. Programming isn't only describing what happens when everything works. It is deciding what happens when things don't go to plan.

That kind of thinking stays valuable however good our tools get.

## Knowing code is not the same as understanding programming

Imagine two developers. Developer A knows JavaScript, React and Python, remembers common patterns and can reproduce code from tutorials. Developer B doesn't remember every syntax detail, but knows how to approach a problem, break it down and investigate errors. Both are handed a problem they have never seen, and both have an AI assistant.

Who does better? The strongest person has both skills. But syntax alone doesn't tell you when to use repetition or how to divide a big problem into smaller responsibilities. You can follow a tutorial and reproduce an app without understanding the decisions behind it. AI makes the second kind of skill more valuable, because it is what lets you direct the tool and check its work.

Suppose an AI builds your e-commerce app and then the checkout fails, prices are calculated incorrectly, or a customer can buy an item that is out of stock. Someone who understands the problem can investigate, evaluate and guide the fix, and can use the AI to do it faster. Someone who doesn't is stuck hoping the next answer is right.

Can you build something with AI without understanding how it works? For small, simple projects, often yes, and that is a real strength of these tools. The question is what happens when something breaks, when the app needs to grow, or when it handles money or personal data.

## How to learn well with AI

Used well, AI can speed up your learning instead of replacing it. A few habits help:

- Ask it to explain code line by line, then explain it back in your own words.
- Before you run something, predict what it will do.
- When something breaks, try to work out why before asking for the fix.
- Treat it like a patient tutor available at any hour, not a vending machine.

## Where this goes next

Is it still worth learning to program? My answer is yes, and perhaps more than before. The tools are more powerful, and powerful tools reward people who understand what they are doing.

The programs we write also don't exist in isolation. Think of sending a message on WhatsApp. It seems simple, but a whole system sits behind it. The next part of the series looks at how an application works beyond the screen: how its components communicate and work together as a system.
