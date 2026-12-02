import "./styles.css";
import { createStorage } from "./storage";
import { App } from "./ui/app";

void new App(createStorage()).init();
