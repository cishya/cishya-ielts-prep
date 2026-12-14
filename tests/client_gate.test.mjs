import { test } from "node:test";
import assert from "node:assert/strict";
import { GenerationGate } from "../clientGenerationGate.mjs";
const ack = (request="r1", generation=1) => ({session_id:"s1", request_id:request, generation_id:generation, turn_id:request});
const audio = (turn="r1", generation=1, index=0) => ({session_id:"s1",turn_id:turn,generation_id:generation,chunk_index:index,is_final:false});
test("no playback before a matched acknowledgement",()=>{
  const g=new GenerationGate("s1");g.beginRequest("r1");
  assert.equal(g.acceptsAudio(audio()),false);
  assert.equal(g.acknowledge(ack("old")),false);
  assert.equal(g.acknowledge(ack()),true);
  assert.equal(g.acceptsAudio(audio()),true);
});
test("interruption closes the old generation before server reply",()=>{
  const g=new GenerationGate("s1");g.beginRequest("r1");g.acknowledge(ack());
  g.beginRequest("r2");assert.equal(g.acceptsAudio(audio()),false);
  assert.equal(g.acknowledge(ack("r1",2)),false);
  assert.equal(g.acknowledge(ack("r2",1)),false);
  assert.equal(g.acknowledge(ack("r2",2)),true);
  assert.equal(g.acceptsAudio(audio("r1",2)),false);
  assert.equal(g.acceptsAudio(audio("r2",2)),true);
});
test("ordered unique chunks, final closes playback admission",()=>{
  const g=new GenerationGate("s1");g.beginRequest("r1");g.acknowledge(ack());
  assert.equal(g.acceptsAudio(audio("r1",1,1)),false);
  assert.equal(g.acceptsAudio(audio()),true);
  assert.equal(g.acceptsAudio(audio()),false);
  assert.equal(g.acceptsAudio({...audio("r1",1,1),is_final:true}),true);
  assert.equal(g.acceptsAudio(audio("r1",1,2)),false);
});
test("foreign session and unacknowledged future generation rejected",()=>{
  const g=new GenerationGate("s1");g.beginRequest("r1");
  assert.equal(g.acknowledge({...ack(),session_id:"s2"}),false);
  g.acknowledge(ack());
  assert.equal(g.acceptsAudio({...audio(),session_id:"s2"}),false);
  assert.equal(g.acceptsAudio(audio("r1",99)),false);
});
