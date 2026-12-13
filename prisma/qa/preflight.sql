SELECT COUNT(*) AS duplicated_keys FROM (
 SELECT JSON_UNQUOTE(JSON_EXTRACT(metadata,'$.externalId')) AS ref FROM posts
 GROUP BY ref HAVING ref IS NOT NULL AND COUNT(*) > 1
) collisions;
SELECT COUNT(*) AS repeated_sources FROM (
 SELECT sourceUrl FROM posts WHERE sourceUrl IS NOT NULL GROUP BY sourceUrl HAVING COUNT(*) > 1
) collisions;
