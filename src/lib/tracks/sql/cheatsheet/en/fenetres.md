# Window functions

A window function computes over a set of rows without dropping any of them: the output row keeps its
columns and the window adds a value. `GROUP BY` collapses, `OVER` thickens.

## OVER: a frame, not a grouping

An empty `OVER ()` covers the whole table; `PARTITION BY` redraws the frame per group and restarts
the counter on each. Without `OVER`, the same function is an aggregate again: it collapses the rows,
or raises an error inside `WHERE`.

| Spelling | Frame of the window |
|---|---|
| `OVER ()` | the whole table |
| `OVER (PARTITION BY g)` | group `g`, in full |
| `OVER (ORDER BY v)` | from the start up to the current row, group by group with `PARTITION BY` |

```sql
CREATE TABLE ventes(region TEXT, montant INTEGER);
INSERT INTO ventes VALUES ('nord', 100), ('nord', 250), ('sud', 40);

SELECT region, montant, count(*) OVER () AS lignes_total,
       sum(montant) OVER (PARTITION BY region) AS total_region
FROM ventes;
```

## Ranking: three functions, three behaviours

On scores 90, 90, 70:

| Function | Numbers returned | After a tie |
|---|---|---|
| `row_number()` | 1, 2, 3 | unique number, never shared |
| `rank()` | 1, 1, 3 | skips the places taken |
| `dense_rank()` | 1, 1, 2 | no gap |

`row_number` is the only one that guarantees one number per row: on a tie in the sort key the row
order is undefined, hence a second, tie-breaking column inside the window.

## LAG and LEAD: reading the neighbour

`lag(v)` reads the previous row in the window order, `lead(v)` the next one, and `NULL` at the edge
of the frame. The third argument is a fallback: `lag(v, 1, 0)` returns `0` on the first day,
`lead(v, 1, v)` returns the current value on the last.

```sql
CREATE TABLE releves(jour TEXT, temp REAL);
INSERT INTO releves VALUES ('lun', 12.5), ('mar', 14.0), ('mer', 11.0);

SELECT jour, temp, temp - lag(temp) OVER (ORDER BY jour) AS ecart,
       lead(temp, 1, temp) OVER (ORDER BY jour) AS lendemain
FROM releves;
```

## Frames: ROWS against RANGE

A frame says which rows the function sees around the current row.

| Frame | Rows seen |
|---|---|
| default with `ORDER BY` | `RANGE … CURRENT ROW`, ties included |
| default without `ORDER BY` | the whole group |
| `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` | the row and its two neighbours |
| `RANGE BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING` | from the current value to the end |

On 10, 20, 20, `sum(v) OVER (ORDER BY v)` returns 10, 55, 55: `RANGE` includes ties, so both 20s
see the same total. With `ROWS` the total advances row by row: 10, 30, 50.

```sql
CREATE TABLE caisse(montant INTEGER);
INSERT INTO caisse VALUES (10), (20), (20);

SELECT montant, sum(montant) OVER (ORDER BY montant) AS cumul_range,
       sum(montant) OVER (ORDER BY montant
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumul_rows
FROM caisse;
```

`last_value` is the trap of the chapter: its default frame stops at the current row, so it returns
that row's value instead of the last value of the group.

```sql
SELECT jour, last_value(temp) OVER (ORDER BY jour) AS courant,
       last_value(temp) OVER (ORDER BY jour
           ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS dernier
FROM releves;
```

## Filtering on a window

Windows are evaluated after `WHERE`, `GROUP BY` and `HAVING`: none of those clauses accepts one, and
SQLite has no `QUALIFY` either. Compute in a subquery, filter outside.

```sql
SELECT client, ref, montant FROM (
  SELECT client, ref, montant,
         row_number() OVER (PARTITION BY client ORDER BY montant DESC) AS rn
  FROM (SELECT 'ada' AS client, 'A1' AS ref, 10 AS montant
        UNION ALL SELECT 'ada', 'A2', 30 UNION ALL SELECT 'bob', 'B1', 7)
) WHERE rn = 1;
```

## GROUP BY or a window?

`GROUP BY` answers "how much per group" and loses the detail; a window answers the same on every row
and keeps the detail. In a query that already groups, the window applies to the computed totals:
`sum(sum(v)) OVER ()` returns the grand total, not the sum of the original rows.

Rule: when the question says "per group" and "every row", it is a window.
