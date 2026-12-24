import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import RuleSet from '@civ-clone/core-rule/RuleSet';
import RuleSetRegistry from '@civ-clone/core-rule/RuleSetRegistry';
import { dropFromRuleSets } from '../registerContent';
import { expect } from 'chai';

describe('three-kingdoms: rule sets that name rules taken out', (): void => {
  it('lose those names from every declaration of the set, and go when nothing is left', (): void => {
    const ruleSets = new RuleSetRegistry(new RuleRegistry());

    // A set declared twice, as a plugin extending Civilization's set of units going obsolete would leave it.
    ruleSets.register(
      new RuleSet('obsolescence', 'obsolete/Cannon', 'obsolete/Knight'),
      new RuleSet('obsolescence', 'obsolete/Elephant', 'kept'),
      new RuleSet('emptied', 'obsolete/Cannon'),
      new RuleSet('emptied', 'obsolete/Elephant')
    );

    expect(ruleSets.declarations('obsolescence')).to.have.lengthOf(2);

    dropFromRuleSets(ruleSets, [
      'obsolete/Cannon',
      'obsolete/Knight',
      'obsolete/Elephant',
    ]);

    expect(ruleSets.get('obsolescence')!.memberIds()).to.eql(['kept']);
    expect(ruleSets.get('emptied')).to.equal(null);
  });
});
