# Accessibility in the mobile app

The app targets WCAG 2.2 at Level A and Level AA, the same target as the portal. The W3C's WCAG2ICT note says how each criterion applies to a native app. `nudge-web/docs/accessibility.md` is the standard for the whole product. This document covers what is different on a phone.

This is a target, not a result. The app is a prototype. It has not been audited, and nobody has yet gone through it with VoiceOver or TalkBack on a phone. See [What a person still has to check](#what-a-person-still-has-to-check).

## Rules for a screen

### Names, roles, and states

- Build a control from `components/ui`. Those components carry the role and the state: a button, a switch with on and off, a checkbox, a radio button in a group, a pressed filter, a dialog.
- A control with no text has an `accessibilityLabel` that says what it does, such as "Check for new nudges". When a control shows text and also has a label, the label starts with that text, so a person using voice control can say what they see.
- A row that opens something is one element for a screen reader. Put the label on the `Pressable` and write it as one sentence: who it is from, the title, the preview, the types, when it arrived. `components/inbox-row.tsx` is the pattern.
- A picture that repeats text beside it is hidden with `aria-hidden`. An organisation's logo or initial is hidden, because the name is always beside it. A category icon beside an organisation's name is hidden the same way.
- A screen has one title, drawn with `variant="h1"`, and its sections use headings. A screen reader can move between them.
- The chosen tab is not shown by colour alone. Its icon is drawn heavier, and the tab bar reports which tab is selected.

### Text size

- Text follows the phone's text size. Do not set `allowFontScaling={false}` or `maxFontSizeMultiplier` on text a person reads. The one exception is the initial inside a logo tile, which is decoration.
- Give a control a minimum height, never a fixed one, so it grows with its text. Use `minHeight: 48` in its `StyleSheet` as a starting point.
- Do not cut off text that a person needs. A nudge's title in the inbox is shown in full. The preview under it is cut at two lines, because the whole nudge is one tap away. An answer on the Questions list is cut at one line, because the question is one tap away. The row's label still reads the whole answer.
- A row of filters scrolls sideways. Nothing else on a screen should.

### Touch targets

- A target is at least 48 by 48. That covers 44 points on iOS and 48 dp on Android.
- A control that is drawn smaller reaches 48 with `hitSlop`. The round controls over a nudge's banner are 40 across with a slop of 4.
- Keep 8 or more between two targets.
- A link inside a sentence is the exception WCAG allows. Do not put two links side by side in a nudge.

### Colour and contrast

- Use `useTheme().colors` from `lib/theme` for the current appearance. System follows the phone; Light and Dark override it. `npm run tokens:sync` copies the portal palette into `tokens/portal-theme.json`, so a fix is made once, in the portal.
- Text is 4.5:1 against what is behind it. The edge of an input, a checkbox, a radio button, a filter, and a switch is 3:1. `tests/contrast.test.ts` lists the pairs the app draws and fails when a palette change breaks one. Add a pair there when a component draws a new one.
- Screens use the login wash: accent at 40% over the background. The tab bar stays the card colour. Red text is `colors.destructiveForeground`. Required sits on the wash. A field error on the first-run profile sits on a card. An alert draws red on a card. `colors.destructive` is a fill with white text. The Unsubscribe button on a subscribed channel uses that fill, and so does the button that confirms leaving the channel.
- A count badge is `CountBadge` in `components/ui/count-badge.tsx`: a small red circle with the number inside. It uses the light destructive fill and white text in both appearances, because the dark destructive fill is too close to a dark card. The number is the state, not the colour alone. Hide the badge from a screen reader when the parent already names the count. On the chosen Unanswered tab the badge has a card-coloured ring, because the red fill is too close to the primary tab fill.
- The border of a card and of an outline button is decoration. It is about 1.3:1, so never rely on it to show a state.
- Never show a state by colour alone. Add text or an icon.
- A nudge keeps the colours its author chose in the light and the dark theme. The screen a nudge is read on is white in both.

### Motion

- Nothing moves unless it has to. A dialog and a menu fade in, and both use `ReduceMotion.System`, so they appear at once when the phone asks for reduced motion.
- A loading placeholder is still on a phone.
- Screen transitions are the platform's own, and follow the phone's setting.
- Do not add an animation with `withTiming`, `withSpring`, or a layout animation without `reduceMotion(ReduceMotion.System)`.

### Gestures

- Every gesture has a control that does the same thing. Pull to refresh in the inbox currently has no button beside the title.
- Nothing needs a swipe, a long press, or a drag.

### Messages and errors

- An error is drawn with `ErrorState` or `ErrorNotice`. Both have `role="alert"`, so a screen reader reads them when they appear. They say what happened and what was not changed.
- A notice that is always on the screen has `role="none"`, so it is read in order and does not interrupt.
- When something changes that a sighted person sees and a screen reader user would not, say it with `AccessibilityInfo.announceForAccessibility`: "Subscribed to Fixtures", "Unsubscribed from Fixtures", "Nudges paused for Parish News", "Nudges resumed for Parish News", "2 new nudges", "Your answers were removed".
- Channel settings uses `SwitchRow` for Pause nudges. The switch reports on and off. While nudges are paused, the channel screen and the Subscriptions card show the words "Nudges paused", not colour alone.
- A question is always optional. The question screen says so in an info notice. Each question says whether to choose one answer or any that apply.

### Dialogs, sheets, and menus

- Use `AlertDialog` for a confirmation. Its title names the action, its description asks the question, and each button says what it does: "Unsubscribe", "Stay subscribed". Never "OK" and "Cancel".
- If leaving a channel would remove a stored answer, the unsubscribe dialog says so in an info notice under the description. The notice is read in order.
- The destructive button stays in place, and the dialog stays open, until the change has happened or has failed.
- Use a sheet for content that slides up over the current screen. `SheetScreen` in `components/sheet-screen.tsx` is the pattern: a title and a body that scrolls. A swipe or the Android Back button closes it.
- After subscribing, the sheet asks questions. The intro says they are optional. Each question says whether to choose one answer or any that apply. A save that fails is drawn with `ErrorNotice`.
- A menu item is 48 tall.

### Asking for permission

- The app does not ask the phone for a permission on the way in. When push notifications are built, ask at the moment a person turns notifications on for a channel, and explain first in the app's own words.
- A QR code is never the only way to reach a channel. The link does the same thing.

## Rules for a nudge

`components/nudges/nudge-renderer.tsx` draws a nudge. It can only expose what the nudge format carries.

| Block     | What a screen reader gets                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------- |
| Heading   | Its text, as a heading. React Native cannot report the level on a phone, so the level is not announced. |
| Paragraph | Its text. A link is underlined, is announced as a link, and says which site it opens.                   |
| Image     | "Image. No description was provided." The format has no description yet. A file name is never read out. |
| Separator | Nothing. It is decoration.                                                                              |
| Group     | Its blocks, in order.                                                                                   |
| Columns   | Each column's blocks, from the first column to the last.                                                |

- A link opens only an `https` address, and only after the app has shown the site's name and the person has agreed.
- Columns stay side by side at every text size. An author should keep the text in a column short.
- `tests/contrast.test.ts` checks that every heading and paragraph in the sample nudges is 4.5:1 against the background it ends up on, including one it inherits. The format lets an author choose a pair that fails, and the app draws it as authored. The portal has to stop that before sending.

## What is checked automatically

`npm run check` runs these.

- `tests/contrast.test.ts`: the theme pairs in both themes, and the text in every sample nudge.
- `tests/tokens.test.js` and `npm run tokens:check`: native colours and radii, appearance overrides, and whether the theme, nudge tokens and schema match the portal.
- `tests/fixtures.test.ts`: every sample nudge is a valid document.

Nothing automated checks a label, a role, a target size, or the reading order.

## What a person still has to check

Do these on an iPhone and an Android phone before anyone outside the project uses the app, and write the result down.

1. VoiceOver and TalkBack through the whole journey: welcome, the first-run profile, discover, an organisation, subscribe, the sheet after subscribing, the inbox, a nudge, subscriptions, settings, the Questions list with its Unanswered and Answered tabs, and a question, reset. Listen for the role, the name, and the state of each control, including the required state and postcode on the first-run profile, the unanswered count on the Settings Questions row and on the Unanswered tab, the sheet's questions, Prefer not to say, Save, Clear answer, the unsubscribe notice when an answer would be removed, and errors, and for the announcements after a change.
2. The reading order of the nudge screen: the Back and More controls, the organisation, then the nudge.
3. Focus when a dialog, a sheet, or a menu opens and closes. It should move in, stay in, and return to the control that opened it. After subscribing, the "Subscribed to" announcement should not be cut off when the sheet opens.
4. Whether VoiceOver and TalkBack can reach a link in the middle of a paragraph on its own.
5. The largest text size on both phones, with bold text on. Nothing should be cut off or overlap, and every control should still be reachable.
6. Reduce motion on both phones.
7. Switch Control and an external keyboard.
8. Each target with a finger, near the edges of the screen and over the banner.
9. The light and the dark theme in sunlight.

## Known gaps

Each of these has an entry in `nudge-web/docs/deferred.md`.

- An image has no description, and cannot be marked as decoration. See "Accessible nudge content".
- A heading's level is not announced on a phone. See "Accessibility in the mobile app".
- A link inside a paragraph may not be reachable on its own with a screen reader. See "Accessibility in the mobile app".
- The checks in the list above have not been done. See "Accessibility in the mobile app".
- Columns do not stack at a large text size. See "Columns on a narrow screen".
- Pull to refresh in the inbox has no control that does the same thing without a drag. See "Inbox refresh without a drag".
