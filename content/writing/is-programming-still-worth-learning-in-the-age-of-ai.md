---
title: Is Programming Still Worth Learning in the Age of AI?
type: article
date: 2026-12-20
summary: AI makes starting easier, and it makes understanding what you build more valuable. Notes from Day 1 of Programming in the Age of AI.
tags: programming, ai, learning
---

Here's a question I keep getting asked: if AI can write code in seconds, is it still worth learning how to program?

Maybe you've wondered the same thing.

Hi there, I'm Priime. This article is my answer. It comes from Day 1 of my webinar series, Programming in the Age of AI, and I'll walk you through the main ideas the way I talked them through live.

The short answer is yes. AI has made it easier to start programming, and it has made understanding what you're building more valuable, not less. Let me show you why.

## What AI changes, and what it doesn't

AI coding tools like Google Antigravity and Claude Code can now look through a project, edit files, run commands and test what they've built. Ask one to build an e-commerce app and it will make real progress. If you're learning, that's good news: you can build something real sooner than ever before.

But think about what's left. Someone still has to decide what the shop sells, how checkout should work, what happens when a payment fails, and whether it can be trusted with customers' money. AI can help with every one of those steps. Deciding, judging and being accountable still belong to a person.

I don't base this on what AI can't do today, because that changes fast. I base it on what stays human: deciding what should be built, judging whether it's right, and answering for it when it isn't.

## Five ways people contribute to building software

I came across [a post on X](https://x.com/bcherny/status/2071379474277613732) by Boris Cherny, who leads Claude Code at Anthropic, and it shows how much goes into software beyond typing code. Looking at his own team, he described five archetypes, or kinds of contribution:

- **Prototyper:** comes up with new ideas and tries many of them, most of which never ship.
- **Builder:** quickly turns a prototype or idea into a production-grade product or infrastructure.
- **Sweeper:** cleans up the interface, simplifies code and systems, removes what isn't needed and improves performance.
- **Grower:** takes a product that has been built and keeps improving it so it fits its market better.
- **Maintainer:** owns a mature system and keeps it secure, reliable, fast and efficient as it scales.

These aren't job titles. His point is that they cut across them: some designers act like prototypers, some engineers like sweepers, and most people cover two or three. Which ones a team needs also depends on the stage of the product.

AI can help with a lot of these tasks, and that's great news for beginners, because you can start by prototyping and grow into the other roles. But every one of them still means understanding the product, making decisions and owning the outcome. Someone can prototype an idea with AI in an afternoon. So who turns it into something people can depend on, keeps it simple, improves it over time, and keeps it secure as more people use it?

*Summarised from Boris Cherny's post and [Inc.'s report on it](https://www.inc.com/ashley-couto/claude-code-startup-needs-employee-archetypes/91370409).*

## Programming starts with precise instructions

Imagine asking someone to make you a cup of tea. They'll fill in the gaps: boil the water, find a cup, add the tea. But even a capable helper has to guess. Strong or weak? Milk? Sugar? When nobody says, the result depends on guesses.

A traditional machine can't guess at all. It needs every action, every material and the order spelled out. Even with AI tools that fill in gaps, you only get what you wanted if your instructions, or your review of the result, were precise enough.

That's the heart of programming: turning an outcome you want into instructions a computer can carry out. Every program has three parts. Input is what it receives, like your username and password. Processing is what it does with that, like checking the details are valid. Output is the result, like logging you in or showing an error message.

![Three boxes joined by arrows: input (a username and password), processing (check the details are valid) and output (logged in, or an error message).](/illustrations/input-processing-output.svg "A login, in three parts: input, processing and output.")

## Programming is problem-solving

Let's try one. Imagine a bank asks you to build software that lets customers withdraw money from ATMs. Before you write a single line, there's a lot to work out. Four ideas show how programmers think about it.

**Break the problem into smaller problems.** A withdrawal sounds like one action, but it's really several:

1. The customer inserts their card.
2. The system asks for the PIN and checks it.
3. The customer enters the amount.
4. The system checks the account balance.
5. The system checks the ATM's cash and the withdrawal rules.
6. The transaction is approved and the account is updated.
7. The ATM dispenses the cash and gives a confirmation.

![A sketch of an ATM with seven numbered parts, matching the seven steps of a withdrawal.](/illustrations/atm-withdrawal-steps.svg "The seven steps of an ATM withdrawal, shown on the machine.")

This is called problem decomposition. It's also how you give an AI a request it can do well.

**Decide what happens in different situations.** What if the PIN is wrong? What if the PIN is right but the balance is too low? What if the balance is fine but the ATM is out of cash? Programmers write rules for each case, so the program takes a different path depending on whether a condition is met.

**Repeat, with limits.** If someone gets the PIN wrong, the system might let them try again, but not forever. Repeating something until a condition is met or a limit is reached is what a loop does.

![A flowchart. The PIN is checked. A wrong PIN loops back for another try until the tries run out and the card is blocked. A correct PIN leads to a check for enough money, then a check that the ATM has enough cash, and then the cash is dispensed and recorded.](/illustrations/atm-decisions-and-retry.svg "The ATM's decisions, and the loop that lets you try the PIN again, with a limit.")

**Plan for what could go wrong.** The network can drop. The cash dispenser can fail. The system might approve a withdrawal but not dispense the cash, or dispense the cash but fail to record it. Programming isn't just describing what happens when everything works. It's deciding what happens when things don't go to plan.

That kind of thinking stays valuable however good our tools get.

## Knowing code is not the same as understanding programming

Picture two developers. Developer A knows JavaScript, React and Python, remembers common patterns and can reproduce code from tutorials. Developer B doesn't remember every bit of syntax, but knows how to approach a problem, break it down and track down errors. Both get a problem they've never seen, and both have an AI assistant.

Who does better? Honestly, the strongest person has both skills. But syntax alone doesn't tell you when to use repetition or how to split a big problem into smaller responsibilities. You can follow a tutorial and rebuild an app without understanding the decisions behind it. AI makes that second skill more valuable, because it's what lets you direct the tool and check its work.

Say an AI builds your e-commerce app and then checkout fails, prices come out wrong, or a customer can buy something that's out of stock. If you understand the problem, you can investigate, judge and guide the fix, and use the AI to do it faster. If you don't, you're stuck hoping the next answer is right.

So can you build something with AI without understanding how it works? For small, simple projects, often yes, and that's a real strength of these tools. The question is what happens when something breaks, when the app needs to grow, or when it handles money or personal data.

## How to learn well with AI

Used well, AI can speed up your learning instead of replacing it. A few habits help:

- Ask it to explain code line by line, then explain it back in your own words.
- Before you run something, predict what it will do.
- When something breaks, try to work out why before you ask for the fix.
- Treat it like a patient tutor who's there at any hour, not a vending machine.

## Where this goes next

So, is it still worth learning to program? I think yes, and maybe more than before. The tools are more powerful, and powerful tools reward people who understand what they're doing.

The programs we write never exist in isolation, either. Think about sending a message on WhatsApp. It feels simple, but a whole system sits behind it. That's where the series goes next: how an application works beyond the screen, and how its parts communicate and work together as a system.

Thanks for reading, and I'll see you in the next one.
