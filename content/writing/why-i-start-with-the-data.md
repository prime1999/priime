---
title: Why I start with the data
type: blog
date: 2026-10-20
summary: Most bugs are a data model that doesn't match reality. Here is the habit that saves me the most time.
tags: engineering, habits
---

Before I write a single screen, I write down the data. Not the tables, the *facts*: what exists, what changes, and who changes it.

## The question I ask first

What would have to be true for this feature to be wrong? If I can't answer that, I don't understand the data yet.

## A small example

A booking system sounds simple until you ask what a "booking" is while it is being rescheduled. Is it one booking or two? The answer decides the whole design.

> Good data models make the code boring. Boring code is what you want at 2am.

## What I do now

- Write the sentences before the schema.
- Draw the states a record can be in, and the moves between them.
- Delete one field before I add one.

That's it. It isn't clever, it just works.
