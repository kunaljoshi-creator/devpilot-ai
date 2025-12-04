import { MongoClient, Db } from 'mongodb';
import { Project, ProjectSaveRequest } from '../types';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

let client: MongoClient | null = null;
let db: Db | null = null;
const inMemoryStore = new Map<string, Project>();

/**
 * Initialize MongoDB connection
 */
export async function initDatabase(): Promise<void> {
  try {
    const uri = process.env.MONGODB_URI || process.env.DATABASE_URL;

    if (!uri) {
      logger.warn('No database URI provided, using in-memory store');
      return;
    }

    // If it's a PostgreSQL URL, skip MongoDB
    if (uri.startsWith('postgresql://') || uri.startsWith('postgres://')) {
      logger.warn('PostgreSQL URL detected, MongoDB not initialized');
      return;
    }

    client = new MongoClient(uri);
    await client.connect();
    db = client.db();

    // Create indexes
    const collection = db.collection('projects');
    await collection.createIndex({ createdAt: -1 });
    await collection.createIndex({ name: 1 });

    logger.info('MongoDB connected');
  } catch (error) {
    logger.warn({ error }, 'MongoDB connection failed, using in-memory store');
  }
}

/**
 * Get projects collection
 */
function getCollection(): any {
  if (db) {
    return db.collection('projects');
  }
  return null;
}

/**
 * Save a project
 */
export async function saveProject(
  request: ProjectSaveRequest
): Promise<Project> {
  const project: Project = {
    id: uuidv4(),
    name: request.name,
    description: request.description,
    prompt: request.prompt,
    architectureResult: request.architectureResult,
    repoAnalysisResult: request.repoAnalysisResult,
    ragIndexId: request.ragIndexId,
    metadata: request.metadata,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    const collection = getCollection();

    if (collection) {
      await collection.insertOne(project);
      logger.info({ projectId: project.id }, 'Project saved to MongoDB');
    } else {
      inMemoryStore.set(project.id, project);
      logger.info({ projectId: project.id }, 'Project saved to memory');
    }

    return project;
  } catch (error: any) {
    logger.error({ error }, 'Failed to save project');
    throw new Error(`Failed to save project: ${error?.message || 'Unknown error'}`);
  }
}

/**
 * Get a project by ID
 */
export async function getProject(id: string): Promise<Project | null> {
  try {
    const collection = getCollection();

    if (collection) {
      const project = await collection.findOne({ id });
      return project;
    } else {
      return inMemoryStore.get(id) || null;
    }
  } catch (error) {
    logger.error({ error, id }, 'Failed to get project');
    return null;
  }
}

/**
 * List all projects
 */
export async function listProjects(
  page: number = 1,
  limit: number = 20
): Promise<{ projects: Project[]; total: number }> {
  try {
    const collection = getCollection();
    const skip = (page - 1) * limit;

    if (collection) {
      const [projects, total] = await Promise.all([
        collection
          .find()
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .toArray(),
        collection.countDocuments(),
      ]);

      return { projects, total };
    } else {
      const allProjects = Array.from(inMemoryStore.values());
      const sorted = allProjects.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
      const projects = sorted.slice(skip, skip + limit);

      return {
        projects,
        total: allProjects.length,
      };
    }
  } catch (error) {
    logger.error({ error }, 'Failed to list projects');
    return { projects: [], total: 0 };
  }
}

/**
 * Update a project
 */
export async function updateProject(
  id: string,
  updates: Partial<ProjectSaveRequest>
): Promise<Project | null> {
  try {
    const collection = getCollection();

    if (collection) {
      const result = await collection.findOneAndUpdate(
        { id },
        {
          $set: {
            ...updates,
            updatedAt: new Date(),
          },
        },
        { returnDocument: 'after' }
      );

      return result || null;
    } else {
      const project = inMemoryStore.get(id);
      if (project) {
        const updated = {
          ...project,
          ...updates,
          updatedAt: new Date(),
        };
        inMemoryStore.set(id, updated);
        return updated;
      }
      return null;
    }
  } catch (error) {
    logger.error({ error, id }, 'Failed to update project');
    return null;
  }
}

/**
 * Delete a project
 */
export async function deleteProject(id: string): Promise<boolean> {
  try {
    const collection = getCollection();

    if (collection) {
      const result = await collection.deleteOne({ id });
      return result.deletedCount > 0;
    } else {
      return inMemoryStore.delete(id);
    }
  } catch (error) {
    logger.error({ error, id }, 'Failed to delete project');
    return false;
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    logger.info('MongoDB connection closed');
  }
}

