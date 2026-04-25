# Second Test Assignment

**Date:** 28.11.2025

**Version:** 1.0

**For the position:** Full Stack Developers
 
# Test Assignment

## Task

Imagine we live in a world where people communicate by numbers. Anyone can start a "discussion" by choosing a starting number. And anyone can respond to his number by choosing an operation and his number, which will result in a new number. Such "communication" can go on indefinitely and produce new and new chains of "discussions" like posts and comment trees in social networks.

![Untitled](https://prod-files-secure.s3.us-west-2.amazonaws.com/a068d193-53ca-40ce-8b84-22ec38d03cae/9ee79787-7bc1-4917-975b-8a31fc62f692/Untitled.png)

The assignment is to write a one-page application that includes server side and client side, choose method of data storage on the server side, design a communication protocol between the server and the client. Graphical design is not important, but a component-based approach to implementing controls is encouraged. Cross-browser support is not important, it is enough that the solution works in Chrome of the latest version.

## Recommended minimum set of technologies

- NodeJS
- TypeScript
- React
- Docker Compose

## Basic definitions

- A starting number is a number that starts the computation tree. As in
Twitter a starting post on which users can comment.
- Operations are addition, subtraction, multiplication and division operations
that are added to the number obtained either at the start or as a result of
previous computations. They are applied as follows: the left argument takes
as its left argument the number available in the previous step, which is
obtained either as the starting number or as the result of the operation. As
the right number, the user publishing the operation chooses any number at
his/her discretion.
- The calculation tree is all operations from the starting number, including all
operations on all results of previous calculations.

## Business Scenarios:

1. I as an unregistered user can see the tree of all user posts on the page.
2. I as an unregistered user can create an account to log in with username
and password.
3. I as an unregistered user can go through the authentication process and
change my role to a registered user.
4. I as a registered user can start a chain of calculations by publishing a
starting number.
5. I as a registered user can add an operation on the selected starting number
by specifying the type of operation and selecting a number of my choice as
the right argument of the operation.
6. I as a registered user can respond to any other calculations by publishing
new ones.

It is not necessary but desirable to show proficiency with testing tools
including coverage.

## Submission

Provide a link to a live version of your project using GitHub Pages, CodePen, Vercel, Netify or similar services. Submit your project link via Upwork chat. 

PS: The code should be hosted on GitHub in a public repository. Please note that I may request access to this repository if further review is needed.

## Conclusion

To ensure you have read and understood the requirements and agree to the deadline, please send a confirmation message stating that you have started working on the test assignment. From the moment we receive your confirmation, the 48-hour period will begin.

Wishing you the best of luck!