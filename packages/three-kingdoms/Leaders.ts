import { Hebei, Shu, Wei, Wu } from './Civilizations';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Leader from '@civ-clone/core-civilization/Leader';

// A save names a leader by its class, so each is a named class.

export class CaoCao extends Leader {
  static civilization(): typeof Civilization {
    return Wei;
  }

  name(): string {
    return 'Cao Cao';
  }
}

export class LiuBei extends Leader {
  static civilization(): typeof Civilization {
    return Shu;
  }

  name(): string {
    return 'Liu Bei';
  }
}

export class SunQuan extends Leader {
  static civilization(): typeof Civilization {
    return Wu;
  }

  name(): string {
    return 'Sun Quan';
  }
}

export class YuanShao extends Leader {
  static civilization(): typeof Civilization {
    return Hebei;
  }

  name(): string {
    return 'Yuan Shao';
  }
}
