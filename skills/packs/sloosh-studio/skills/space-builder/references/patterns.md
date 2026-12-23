# Five shapes

Look up the real node kinds with `list_node_kinds`. The names here are plain words, not kinds.

## 1. One in, one out
Photo, then a fixed prompt, then an image.
For a house look applied to any product. Keep the style reference inside, off the form.

## 2. Plate, then type
Photo and headline, then a picture with a quiet area, then a layout step that sets the words.
For ads and banners. The words stay correct because no model draws them. Always choose this when text must be exact.

## 3. One idea, many sizes
Photo, then one approved picture with a checkpoint, then a version for each size.
For a set of placements. The person approves once, before the repeats cost anything.

## 4. A list
Table of products, then one step repeated over each row, then a set of images.
For catalogues. Test with one row. Say what the whole list will cost before anyone runs it.

## 5. Look, then make
Photo, then a step that reads it, then a prompt that uses what it read, then an image.
For inputs that differ a lot. The reading step also catches a bad photo before the paid part.

## Choosing

- Text must be exact: 2.
- Someone must approve: 3, or add a checkpoint.
- More than five of anything: 4.
- Every input is different: 5.
- Not sure: 1. Add a step only when a test fails without it.

## A good form

- A label says what to give: "Photo of the product on its own". Never "Input 1".
- Help text says what goes wrong: "A plain background works best."
- Start each field with a value that works, so a first run succeeds.
- Hide a setting nobody should change.
