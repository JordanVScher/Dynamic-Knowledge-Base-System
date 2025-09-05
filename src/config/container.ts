// src/config/container.ts
import { container } from "tsyringe";
import { TopicController } from "../controllers/topic.controller";
import { ResourceRepository } from "../repositories/resource.repository";
import { TopicRepository } from "../repositories/topic.repository";
import { UserRepository } from "../repositories/user.repository";
import { TopicService } from "../services/topic.service";
import { SQLiteConnection } from "./db/sqllite-connection";

// --- Create DB instance manually ---
const sqliteConnection = new SQLiteConnection();

// --- Register the instance ---
container.registerInstance(SQLiteConnection, sqliteConnection);

// --- Repositories ---
const userRepo = new UserRepository(sqliteConnection);
const resourceRepo = new ResourceRepository(sqliteConnection);

container.registerInstance(UserRepository, userRepo);
container.registerInstance(ResourceRepository, resourceRepo);

const topicRepo = new TopicRepository(sqliteConnection, resourceRepo);
container.registerInstance(TopicRepository, topicRepo);

// --- Services ---
const topicService = new TopicService(topicRepo, resourceRepo);
container.registerInstance(TopicService, topicService);

// --- Controllers ---
const topicController = new TopicController(topicService);
container.registerInstance(TopicController, topicController);
