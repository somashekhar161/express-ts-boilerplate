import { UserRepository } from './modules/users/users.repository';
import { PostRepository } from './modules/posts/posts.repository';
import { UserService } from './modules/users/users.service';
import { PostService } from './modules/posts/posts.service';
import { UserController } from './modules/users/users.controller';
import { PostController } from './modules/posts/posts.controller';

class Container {
  private _repositories: {
    user: UserRepository;
    post: PostRepository;
  } | null = null;

  private _services: {
    user: UserService;
    post: PostService;
  } | null = null;

  private _controllers: {
    user: UserController;
    post: PostController;
  } | null = null;

  private get repositories() {
    if (!this._repositories) {
      this._repositories = {
        user: new UserRepository(),
        post: new PostRepository(),
      };
    }
    return this._repositories;
  }

  private get services() {
    if (!this._services) {
      this._services = {
        user: new UserService(this.repositories.user),
        post: new PostService(this.repositories.post, this.repositories.user),
      };
    }
    return this._services;
  }

  private get controllers() {
    if (!this._controllers) {
      this._controllers = {
        user: new UserController(this.services.user),
        post: new PostController(this.services.post),
      };
    }
    return this._controllers;
  }

  getRepositories() {
    return this.repositories;
  }

  getServices() {
    return this.services;
  }

  getControllers() {
    return this.controllers;
  }
}

export const container = new Container();
