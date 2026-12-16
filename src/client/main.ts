/** Everything that runs in the visitor's browser. */
import { setUpAnalytics } from "./analytics.ts";
import { setUpForm } from "./form.ts";
import { setUpLanguages } from "./languages.ts";
import { setUpMenu } from "./menu.ts";
import { setUpSearch } from "./search.ts";

setUpMenu();
setUpLanguages();
setUpForm();
setUpAnalytics();
void setUpSearch();
