# A5
## Authors
Names: Yumeng Sun

Emails: yumens11@uci.edu

Group: 38

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

Angular, Ionic.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

Please start in a5/cat-diary folder.

cd cat-diary
npm install
ionic serve


3. How long, in hours, did it take you to complete this assignment?

About 20

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

https://ionicframework.com/docs/angular/your-first-app
https://youtu.be/GHyQ0jRlI38?si=9Om_Y_q5kn755qF5
https://catfact.ninja/
https://dev.to/aybee5/what-is-an-api-for-a-beginner-with-an-example-2e6i


Queries to AI:
1, What are some common types of daily activities that master do with their cats?
2, Why does rgb(var(--care-accent)) work with 3 numbers but fail when the variable is set to blue?
3, What is the difference between an Ionic toast and an alert? When should a message require the user to tap a button?

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

None.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

11/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 1/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

Colors: Users can choose pink, blue, or green as the theme color in Settings.
Font: I used Kablammo for the cat’s thank-you message. Users can also change the app’s font size in Settings.
Other CSS: I used border-radius to give the empty activity message rounded corners.

### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

There are 3 types of cat care activities, so I build CareCategoryComponent to reuse it. Each category uses the same layout with a checkbox, an expandable activity list, and an input for adding a custom activity.

9. pages.

My app has three pages. Users can track cat care on Today, view saved records on History, and change their preferences on Settings.

10. interactive feature(s).

1, In the Today and History pages, users can select a date at the top of the screen to view the checklist or saved record for that day.
2, In the Today page, users can check off activities and see the progress bar update as they complete each care category.
3, In the Settings page, users can change the theme color and font size, and add or remove custom activities.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

1, Fetch data from a public API: https://catfact.ninja/. I use this API to get a random cat fact when users complete all tasks and save their checklist. This gives users a small reward they can read on the History page.
2, Back up logged data to device storage: I use IndexedDB to store data, also settings.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

1, User experience design. I designed my app for cat owners and iOS users. I used rounded corners and light background colors for the cards. I put Today, History, and Settings in the bottom tab bar so users can switch pages easily when they use the app on their phone.
2, Responsive design. On the History page, I used one column for small screens and two columns for large screens. This makes each record easy to read on a phone and lets users see more records at once on a larger screen.