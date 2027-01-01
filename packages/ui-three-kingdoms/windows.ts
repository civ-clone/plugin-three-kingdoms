import { Opened, closesWithGame } from '@civ-clone/ui-platform/lib/opened';
import { closeWithView, reports } from '@civ-clone/ui-client/lib/reports';
import PluginRequest from '@civ-clone/ui-protocol/Requests/PluginRequest';
import type { ShownLine } from '@civ-clone/ui-client/lib/shownLines';
import type { Told } from './told';
import type Transport from '@civ-clone/ui-client/Transport';
import { whileOpen } from '@civ-clone/ui-client/lib/mainMenu';

// The scenario's windows, each asked for afresh as it is opened, and again once an order from it has been acted on: what
//  they say of officers and allies changes in anyone's turn, and is never sent unasked.

const windows = new Map<string, Opened>();

/** What a window says, as it was last told. */
export type Shown = {
  title: string;
  lines: ShownLine[];
  /** Where what it's about is, for it to show on the map. */
  place?: { x: number; y: number } | null;
};

export const isShown = (id: string): boolean => windows.has(id);

/** Shows a window, in place of the one there was with its `id`. */
export const show = (
  id: string,
  { title, lines, place = null }: Shown,
  transport: Transport
): void => {
  windows.get(id)?.close();

  const opened = reports
    .current()
    .lines({ id, title, lines, place, transport });

  closesWithGame(opened);
  closeWithView(opened);
  windows.set(id, opened);
  opened.on('close', (): void => {
    if (windows.get(id) === opened) {
      windows.delete(id);
    }
  });
};

export const close = (id: string): void => windows.get(id)?.close();

/** What the worker part answers, or null once the game has been left, or for somebody it doesn't answer: one who watches. */
export const ask = async <Name extends keyof Told>(
  transport: Transport,
  name: Name,
  data: unknown = null
): Promise<Told[Name] | null> => {
  const stillInGame = whileOpen(),
    answer = await transport
      .request(new PluginRequest<Told[Name]>(name, data))
      .catch((): null => null);

  return stillInGame() ? answer : null;
};

/** Gives an order. What is asked for after it is answered once it has been acted on, as both go the same way in turn. */
export const order = (
  transport: Transport,
  name: string,
  data: { [key: string]: unknown }
): void => transport.send('action', { name, ...data } as never);
