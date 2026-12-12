import {
  experiences as softwareExp,
  projects as softwarePro,
} from "./software";
import { experiences as dataExp, projects as dataPro } from "./data_science";

import { certifications, education } from "./education";
import { skills } from "./skills";

const experiences = [...dataExp, ...softwareExp];
const projects = [...dataPro, ...softwarePro].sort((a, b) => {
  const aFeat = a.featured ? 1 : 0;
  const bFeat = b.featured ? 1 : 0;
  return bFeat - aFeat;
});

export { experiences, projects, education, certifications, skills };
