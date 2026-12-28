| Page            | Strategy                                       | Reason                                                                                          |
| --------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| /               | SSG                                            | The introduction is identical for every visitor.                                                |
| /resources      | SSR, no-store                                  | Each search and page request needs current inventory.                                           |
| /resources/[id] | On-demand ISR, 60 seconds                      | Event descriptions can be cached. The database checks capacity again when reserving.            |
| /login          | Client Component in static shell               | Credentials submission reports errors inline.                                                   |
| /dashboard      | Dynamic server page with TanStack Query client | Session checks run before rendering. Private reservations update optimistically in the browser. |
| /staff          | Dynamic SSR and client controls                | The server verifies the role before retrieving fresh records.                                   |
| Custom 404      | Static fallback                                | Missing events share one recovery link.                                                         |
