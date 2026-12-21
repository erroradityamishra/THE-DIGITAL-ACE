-- Add curated context to existing catalogue rows; 0002 contains the same seed data for fresh installs.
alter table public.resources add column if not exists content_snippet text;

update public.resources as r
set content_snippet = seed.content_snippet
from (
  values
    ('https://docs.python.org/3/tutorial/', 'Python is an easy to learn, powerful programming language.'),
    ('https://sqlbolt.com/', 'Welcome to SQLBolt, a series of interactive lessons and exercises designed to help you quickly learn SQL right in your browser.'),
    ('https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', 'Learn how to connect to and visualize data, growing skills'),
    ('https://support.microsoft.com/en-us/excel', 'Find a value in a table or range by row and return a matching result.'),
    ('https://react.dev/learn', 'React apps are made out of components. A component is a piece of the UI (user interface) that has its own logic and appearance.'),
    ('https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', 'The JavaScript Guide shows you how to use JavaScript and gives an overview of the language.'),
    ('https://developer.mozilla.org/en-US/docs/Learn', 'This resource provides a structured set of tutorials teaching the essential skills and practices for being a successful front-end developer, along with challenges and further recommended resources.')
) as seed(canonical_url, content_snippet)
where r.canonical_url = seed.canonical_url;
