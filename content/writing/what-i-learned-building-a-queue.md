---
title: What I learned building a tiny queue
type: blog
date: 2026-11-03
summary: A weekend experiment that taught me why real message brokers are built the way they are.
tags: labs, systems
---

I wanted to know what message brokers protect me from, so I built a very small one.

## The first version lost messages

It was an in-memory list. It was fast, and it lost everything when the process stopped.

## Writing to disk changes everything

An append-only log fixed the loss, and created a new question: when is a message *really* saved? The answer depends on when the operating system flushes to disk.

## What stuck with me

1. Durability is decided after the crash, not before it.
2. A queue that never says "slow down" will eventually fall over.
3. Simple designs are easier to reason about under failure.

You can follow the experiment in the Labs app.
