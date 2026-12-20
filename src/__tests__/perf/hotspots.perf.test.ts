import { describe, it } from "bun:test";

import { component, type EntityId, relation } from "../../entity";
import { World } from "../../world/world";

const ENTITY_COUNT = 8_000;
const WARMUP_ROUNDS = 3;
const MEASURED_ROUNDS = 10;

type Benchmark = { label: string; averageMs: number; samplesMs: number[] };

function measure(label: string, fn: (round: number) => void): Benchmark {
  const samplesMs: number[] = [];
  for (let round = 0; round < WARMUP_ROUNDS + MEASURED_ROUNDS; round++) {
    const start = performance.now();
    fn(round);
    const elapsed = performance.now() - start;
    if (round >= WARMUP_ROUNDS) samplesMs.push(elapsed);
  }
  const averageMs = samplesMs.reduce((sum, elapsed) => sum + elapsed, 0) / samplesMs.length;
  console.log(
    `[ecs-bench] ${label}: mean=${averageMs.toFixed(3)}ms samples=${samplesMs.map((n) => n.toFixed(3)).join(",")}`,
  );
  return { label, averageMs, samplesMs };
}

function makeWorld() {
  const world = new World();
  const Position = component<{ x: number; y: number }>();
  const Velocity = component<{ x: number; y: number }>();
  const ChildOf = component({ sparse: true, exclusive: true });
  const parents = [world.new(), world.new()];
  const entities: EntityId[] = [];

  for (let i = 0; i < ENTITY_COUNT; i++) {
    const entity = world.new();
    entities.push(entity);
    world.set(entity, Position, { x: i, y: i });
    world.set(entity, Velocity, { x: 1, y: -1 });
    world.set(entity, relation(ChildOf, parents[0]!));
  }
  world.sync();
  return { world, Position, Velocity, ChildOf, parents, entities };
}

describe("Focused ECS performance baselines", () => {
  it("measures command sync and cached query iteration", () => {
    const { world, Position, Velocity, entities } = makeWorld();
    using query = world.createQuery([Position, Velocity]);
    let visited = 0;

    measure(`${ENTITY_COUNT} in-place sets + sync`, (round) => {
      for (let i = 0; i < entities.length; i++) {
        world.set(entities[i]!, Position, { x: round, y: i });
      }
      world.sync();
    });

    measure(`${ENTITY_COUNT} two-column query.forEach`, () => {
      visited = 0;
      query.forEach([Position, Velocity], () => visited++);
    });

    if (visited !== ENTITY_COUNT) throw new Error(`Expected ${ENTITY_COUNT} query visits; got ${visited}`);
  });

  it("measures sparse wildcard query filtering", () => {
    const { world, Position, ChildOf } = makeWorld();
    const wildcard = relation(ChildOf, "*");
    using query = world.createQuery([Position, wildcard]);
    let visited = 0;

    measure(`${ENTITY_COUNT} sparse wildcard query.forEach`, () => {
      visited = 0;
      query.forEach([Position], () => visited++);
    });

    if (visited !== ENTITY_COUNT) throw new Error(`Expected ${ENTITY_COUNT} wildcard visits; got ${visited}`);
  });
});
