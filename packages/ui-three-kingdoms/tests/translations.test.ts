import * as Civilizations from '@civ-clone/three-kingdoms/Civilizations';
import * as Improvements from '@civ-clone/three-kingdoms/CityImprovements';
import * as Leaders from '@civ-clone/three-kingdoms/Leaders';
import * as Units from '@civ-clone/three-kingdoms/Units';
import {
  LANDMARKS,
  LANDMARK_PREFIX,
} from '@civ-clone/three-kingdoms/landmarks';
import { CAMPAIGN, CHAPTERS } from './lib/campaign';
import {
  ID,
  LOST_REASON,
  PEOPLE,
  PEOPLE_TO_SAVE,
  SHIPS,
  SHIPS_TO_BURN,
  WON_REASON,
} from '@civ-clone/three-kingdoms/redCliffs/scenario';
import { OBJECTIVES, STEPS } from '@civ-clone/three-kingdoms/redCliffs/story';
import { LAST_YEAR_REASON, REFUSED_REASON } from '@civ-clone/core-scenario';
import { STORYLINES } from '@civ-clone/three-kingdoms/objectives';
import { expect } from 'chai';
import i18next from 'i18next';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import scenario from '@civ-clone/three-kingdoms/scenario';
import RED_CLIFFS from '@civ-clone/three-kingdoms/redCliffs/setting';

// The scenario's map and the chapter's, which share some of theirs.
const EVERY_LANDMARK = [
  ...new Map(
    [...LANDMARKS, ...RED_CLIFFS.landmarks.landmarks].map((landmark) => [
      landmark.id,
      landmark,
    ])
  ).values(),
];

describe('ui-three-kingdoms translations', (): void => {
  before(async (): Promise<void> => {
    await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    // As the page loads them, once i18next is set up.
    require('../translations/en');
  });

  it('name each civilization three ways, and each leader as the leader names itself', (): void => {
    Object.keys(Civilizations).forEach((civilization): void =>
      ['name', 'nation', 'plural'].forEach((key): void =>
        expect(
          i18next.exists(`${civilization}.${key}`, { ns: 'civilization' }),
          `${civilization}.${key}`
        ).to.equal(true)
      )
    );

    Object.entries(Leaders).forEach(([name, LeaderType]): void =>
      expect(
        i18next.t(`Leader.${name}.name`, { ns: 'civilization' }),
        name
      ).to.equal(new (LeaderType as any)().name())
    );
  });

  it('name each power’s people as the power is named', (): void => {
    Object.keys(Civilizations).forEach((civilization): void =>
      expect(
        i18next.t(`${civilization}.plural`, { ns: 'civilization' }),
        civilization
      ).to.equal(i18next.t(`${civilization}.nation`, { ns: 'civilization' }))
    );
  });

  it('name each unit and building, and give each a page', (): void => {
    Object.keys(Units).forEach((unit): void => {
      expect(i18next.exists(`${unit}.name`, { ns: 'unit' }), unit).to.equal(
        true
      );
      expect(i18next.exists(`Civilopedia.text.${unit}`), unit).to.equal(true);
    });

    Object.keys(Improvements).forEach((improvement): void => {
      expect(
        i18next.exists(`Improvement.${improvement}.name`, { ns: 'city' }),
        improvement
      ).to.equal(true);
      expect(
        i18next.exists(`Civilopedia.text.${improvement}`),
        improvement
      ).to.equal(true);
    });
  });

  it('name the rule set by its id, and a game whose opening was refused by its reason', (): void => {
    const { id } = JSON.parse(
      readFileSync(
        resolve(__dirname, '../../setting-china/package.json'),
        'utf8'
      )
    )['civ-clone'].set;

    expect(i18next.t(`PluginSet.${id}`)).to.equal('Three Kingdoms');
    expect(i18next.t(`Scenario.${id}.name`)).to.equal('Three Kingdoms');
    // What a person reads before starting it: when it is set, and that its history is telescoped.
    expect(i18next.t(`Scenario.${id}.description`))
      .to.include('200 to 280')
      .and.to.include('telescoped');
    // The last year's ending, in the words the page looks up by core-scenario's reason.
    expect(LAST_YEAR_REASON).to.equal('scenario-ended');
    expect(
      i18next.t(`GameOver.${LAST_YEAR_REASON}.body`, {
        year: 'AD 280',
        leader: 'Cao Cao',
        nation: 'Wei',
      })
    )
      .to.include('AD 280')
      .and.to.include('Cao Cao of Wei');
    expect(i18next.exists(`GameOver.${LAST_YEAR_REASON}.title`)).to.equal(true);
    expect(i18next.exists(`HallOfFame.reason.${LAST_YEAR_REASON}`)).to.equal(
      true
    );
    ['title', 'body'].forEach((key): void =>
      expect(i18next.exists(`GameOver.${REFUSED_REASON}.${key}`), key).to.equal(
        true
      )
    );
  });

  it('give every step of a storyline a title, its story and what is said when it is done', (): void => {
    const sentences = (text: string): number =>
      text.split(/[.!?](?:\s|$)/).filter((part) => part.trim() !== '').length;

    const steps = STORYLINES.flatMap(({ steps }) => steps),
      everyStep = [...steps, ...OBJECTIVES];

    expect(everyStep).to.have.lengthOf(20 + 4);

    everyStep.forEach(({ id }): void => {
      ['title', 'story', 'completed'].forEach((key): void =>
        expect(
          i18next.exists(`Objectives.${id}.${key}`),
          `Objectives.${id}.${key}`
        ).to.equal(true)
      );

      // A few words, two or three sentences, and one or two.
      expect(
        i18next.t(`Objectives.${id}.title`).split(' ').length,
        id
      ).to.be.within(2, 7);
      expect(sentences(i18next.t(`Objectives.${id}.story`)), id).to.be.within(
        2,
        3
      );
      expect(
        sentences(i18next.t(`Objectives.${id}.completed`)),
        id
      ).to.be.within(1, 2);

      // Each in two paragraphs, which a blank line parts: for the story what happened and then what is asked, and
      //  for what is said once it is done the outcome and then the history.
      ['story', 'completed'].forEach((key): void =>
        expect(
          i18next
            .t(`Objectives.${id}.${key}`)
            .split('\n\n')
            .map((part) => part.trim())
            .filter((part) => part !== ''),
          `${id} ${key}`
        ).to.have.lengthOf(2)
      );
    });

    // A step that asks for cities by name, or for a number of something, says so in what it asks.
    const numbers: { [count: number]: string } = {
      3: 'three',
      4: 'four',
      7: 'seven',
    };

    steps.forEach((step): void => {
      const asked = i18next.t(`Objectives.${step.id}.story`).split('\n\n')[1]!;

      if ('of' in step) {
        const named =
          step.cities ??
          (step.need === 'all'
            ? scenario.seats
                .find(({ civilization }) => civilization === step.of)!
                .cities!.map(({ name }) => name)
            : []);

        named.forEach((name) => expect(asked, step.id).to.include(name));

        if (step.year !== undefined) {
          expect(asked, step.id).to.include(`when ${step.year} comes`);
        }
      } else if ('own' in step) {
        expect(asked, step.id).to.include(`${numbers[step.own]} cities`);
      } else {
        expect(asked, step.id)
          .to.include(numbers[step.count])
          .and.to.include(i18next.t(`${step.unit}.name`, { ns: 'unit' }));
      }
    });

    // And none for an id nothing defines: i18next keeps the keys nested, by id.
    expect(
      Object.keys(
        (i18next.getResourceBundle('en', 'default') as any).Objectives
      )
    ).to.have.members(everyStep.map(({ id }) => id));
  });

  it('ask in the chapter for what its objectives count, by number and by name', (): void => {
    const asked = (step: string): string =>
        i18next.t(`Objectives.${step}.story`).split('\n\n')[1]!,
      numbers: { [count: number]: string } = {
        3: 'three',
        6: 'six',
        8: 'eight',
        10: 'ten',
      };

    expect(asked(STEPS.people)).to.include(
      `${numbers[PEOPLE_TO_SAVE]} of the ${numbers[PEOPLE]}`
    );
    expect(asked(STEPS.envoy))
      .to.include('Zhuge Liang')
      .and.to.include('Chaisang');
    expect(asked(STEPS.fire)).to.include(
      `${numbers[SHIPS_TO_BURN]} of the ${numbers[SHIPS]}`
    );
    ['Linyuan', 'Linxiang', 'Quanling', 'Chenxian'].forEach((town) =>
      expect(asked(STEPS.south)).to.include(town)
    );
  });

  it('tell the campaign and each chapter of it, and how a chapter ends wherever else that is said', (): void => {
    const has = (...keys: string[]): void =>
      keys.forEach((key): void =>
        expect(i18next.exists(key), key).to.equal(true)
      );

    has(
      ...['name', 'description', 'introduction'].map(
        (key) => `Campaign.${CAMPAIGN}.${key}`
      ),
      ...CHAPTERS.flatMap(({ id, set }) => [
        ...['title', 'when', 'briefing', 'won', 'lost'].map(
          (key) => `Campaign.${CAMPAIGN}.chapters.${id}.${key}`
        ),
        `PluginSet.${set}`,
        `Scenario.${set}.name`,
        `Scenario.${set}.description`,
      ]),
      ...[WON_REASON, LOST_REASON].flatMap((reason) => [
        `GameOver.${reason}.title`,
        `GameOver.${reason}.body`,
        `HallOfFame.reason.${reason}`,
      ])
    );
    expect(CHAPTERS.map(({ set }) => set)).to.include(ID);
  });

  it('name every landmark of the maps, and nothing that isn’t one', (): void => {
    const named = (i18next.getResourceBundle('en', 'default') as any)
      .Landmarks as { [id: string]: { [key: string]: string } };

    // i18next keeps the keys nested, by id: an id has no dot in it.
    expect(Object.keys(named)).to.have.members(
      EVERY_LANDMARK.map(({ id }) => id)
    );

    EVERY_LANDMARK.forEach(({ id, kind }): void => {
      const name = i18next.t(`Landmarks.${id}.name`);

      expect(Object.keys(named[id]!), id).to.eql(['name']);
      // As a map letters it: capitals, no "the" and no full stop, and nothing left of the key.
      expect(name, id).to.match(/^[A-Z][a-z]+( of)?( [A-Z][a-z]+){1,2}$/);
      expect(name, id).to.not.match(/^The /);
      // The id is the name, in lower case with hyphens, after what every id begins with.
      expect(id, name).to.equal(
        `${LANDMARK_PREFIX}${name.toLowerCase().replace(/ /g, '-')}`
      );
      // And it says what it is, so that it reads after "the".
      expect(name, id).to.match(
        {
          river: / River$/,
          'mountain-range': / Mountains$/,
          plateau: / Plateau$/,
          plain: / (Plain|Corridor)$/,
          basin: / Basin$/,
          marsh: / Marsh$/,
          lake: / Lake$/,
          sea: / Sea$/,
          gulf: /^Gulf of /,
        }[kind]!
      );
    });

    // No two share a name.
    expect(
      new Set(EVERY_LANDMARK.map(({ id }) => i18next.t(`Landmarks.${id}.name`)))
        .size
    ).to.equal(EVERY_LANDMARK.length);
  });

  it('say “tile”, never “square”, and use no American spelling the page would have to correct', (): void => {
    const text = readFileSync(
      resolve(__dirname, '../translations/en.ts'),
      'utf8'
    );

    expect(text).to.not.match(/\bsquares?\b/i);
    expect(text).to.not.match(/\b(color|honor|armor|defense|center)s?\b/i);
  });
});
