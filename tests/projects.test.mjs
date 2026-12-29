import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  profile,
  projectAt,
  projectPath,
  folderName,
  resolveProject,
  searchProjects,
} from '../src/content.ts';
test('every project has a distinct route, matching source and local preview when supplied', () => {
  const ids = new Set();
  for (const p of profile.projects) {
    const path = projectPath(p);
    assert(!ids.has(path));
    ids.add(path);
    assert.equal(projectAt(path), p);
    assert.equal(folderName(path), p.name);
    assert.equal(resolveProject(p.repo), p);
    assert.equal(resolveProject(p.name), p);
    assert.equal(p.github, profile.github + '/' + p.repo);
    if (p.image) assert(existsSync(new URL('../public' + p.image, import.meta.url)));
    if (p.url) assert.equal(new URL(p.url).protocol, 'https:');
  }
});
test('project searches match multiple words and do not guess ambiguous results', () => {
  assert.equal(resolveProject('  jOuRnI  ')?.repo, 'Experience-Platform');
  assert.equal(searchProjects('Python Playwright')[0]?.name, 'AutoQA');
  assert.equal(resolveProject('Python'), undefined);
  assert.equal(resolveProject(''), undefined);
  assert.deepEqual(searchProjects('zzzzzzzz'), []);
});

test('public profile routes include work, contact and the supplied resume', async () => {
  const { folders, matchesFolder } = await import('../src/content.ts');
  for (const [id, query] of [
    ['experience', profile.experience[0].company],
    ['education', 'SIES'],
    ['certificates', 'Certificates'],
    ['contact', profile.email],
    ['resume', 'PDF'],
  ]) {
    assert(folders.some((f) => f.id === id && matchesFolder(f, query)));
  }
  assert(!folders.some((f) => f.id === 'skills'));
  assert(profile.skills.includes('OpenCV'));
  assert.equal(new URL(profile.linkedin).hostname, 'www.linkedin.com');
  assert(existsSync(new URL('../public' + profile.resume, import.meta.url)));
});

test('the completed KSPL internship is searchable by assignment and certificate', async () => {
  const { folders, matchesFolder } = await import('../src/content.ts');
  for (const [id, term] of [
    ['experience', 'SSRL'],
    ['experience', 'Android'],
    ['certificates', 'KSPL'],
  ]) {
    assert(folders.some((f) => f.id === id && matchesFolder(f, term)));
  }
  assert.equal(new Set(profile.experience.map((e) => e.title)).size, 3);
  assert(profile.certificates[0].url.startsWith(profile.linkedin + '/overlay/'));
});

test('project details include distinct searchable implementation notes', () => {
  for (const project of profile.projects) {
    assert(project.sections.length >= 2);
    assert.equal(new Set(project.sections.map((s) => s.heading)).size, project.sections.length);
    for (const section of project.sections) assert(searchProjects(section.body).includes(project));
  }
  assert.equal(resolveProject('walk-forward validation')?.repo, 'Water_Quality');
});
