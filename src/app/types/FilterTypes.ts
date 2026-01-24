import { Gender, HumanTraffickingAgeGroup, HumanTraffickingYear, Metric, TeenagePregnancyAgeGroup, TeenagePregnancyYear } from "./GeneralTypes";

export type TeenagePregnancyFilter = {
  year: TeenagePregnancyYear;
  ageGroup: TeenagePregnancyAgeGroup;
}

export type HumanTraffickingFilter ={
  year: HumanTraffickingYear;
  gender: Gender;
  metric: Metric;
  ageGroup: HumanTraffickingAgeGroup;
}