import { Prisma } from "@prisma/client";
import { ProjectType } from "../schemas/project.schema";

//PROJECT INTERFACE
export interface IProject {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  type: ProjectType;
  prompt?: string | null;
  tags: string[];
  metadata?: Prisma.JsonValue;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

//PROJECT WITH RELATIONS
export interface IProjectWithRelations extends IProject {
  architecture?: any;
  repoAnalysis?: any;
  ragIndex?: any;
}

//PAGINATED PROJECTS RESPONSE
export interface IPaginatedProjects {
  projects: IProject[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
