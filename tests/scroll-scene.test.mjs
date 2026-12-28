import assert from "node:assert/strict";
import test from "node:test";
import { panelOpacity, sceneAt, sceneZoom, totalUnits } from "../lib/scroll-scene.ts";

const PROJECTS = 7;

test("the hero is the only scene at the top of the page", () => {
  assert.deepEqual(sceneAt(0, PROJECTS), { from: 0, to: 0, blend: 0 });
  assert.equal(panelOpacity(0, 0), 1);
  for (let scene = 1; scene <= PROJECTS; scene++) assert.equal(panelOpacity(scene, 0), 0);
});

test("each project rests alone on screen, fully readable", () => {
  for (let scene = 1; scene <= PROJECTS; scene++) {
    const position = scene + 0.2;
    assert.equal(sceneAt(position, PROJECTS).blend, 0);
    assert.equal(sceneAt(position, PROJECTS).from, scene);
    assert.equal(panelOpacity(scene, position), 1);
    assert.equal(panelOpacity(scene - 1, position), 0);
    assert.equal(panelOpacity(scene + 1, position), 0);
  }
});

test("scrolling blends into the next project without jumps", () => {
  const step = 0.01;
  let previous = 0;
  for (let position = 0; position <= totalUnits(PROJECTS); position += step) {
    const { from, blend } = sceneAt(position, PROJECTS);
    const travelled = from + blend;
    assert.ok(travelled >= previous - 1e-9, `went backwards at ${position}`);
    assert.ok(travelled - previous < 0.05, `jumped at ${position}`);
    previous = travelled;
  }
  assert.equal(previous, PROJECTS);
});

test("the last project never blends into a missing one", () => {
  assert.deepEqual(sceneAt(totalUnits(PROJECTS), PROJECTS), { from: PROJECTS, to: PROJECTS, blend: 0 });
});

test("two project texts are never readable at the same time", () => {
  for (let position = 0; position <= totalUnits(PROJECTS); position += 0.01) {
    let visible = 0;
    for (let scene = 0; scene <= PROJECTS; scene++) if (panelOpacity(scene, position) > 0) visible++;
    assert.ok(visible <= 1, `${visible} texts at ${position}`);
  }
});

test("the camera always moves forward and never shows image edges", () => {
  assert.equal(sceneZoom(0, 0), 1);
  for (let scene = 0; scene <= PROJECTS; scene++) {
    assert.ok(sceneZoom(scene, scene - 0.45) >= 1);
    assert.ok(sceneZoom(scene, scene + 1) > sceneZoom(scene, scene));
  }
});
