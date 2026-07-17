import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  // Auth
  isLoggedIn = false;
  isRegister = false;
  username = '';
  password = '';
  token = '';
  message = '';

  // Tasks
  tasks: any[] = [];
  newTask = { title: '', description: '', status: 'pending' };
  editingTask: any = null;

  apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  register() {
    this.http.post(`${this.apiUrl}/register`, {
      username: this.username,
      password: this.password
    }).subscribe({
      next: () => {
        this.message = 'Registered! Please login.';
        this.isRegister = false;
      },
      error: (err) => this.message = err.error.message
    });
  }

  login() {
    this.http.post<any>(`${this.apiUrl}/login`, {
      username: this.username,
      password: this.password
    }).subscribe({
      next: (res) => {
        this.token = res.token;
        this.isLoggedIn = true;
        this.message = '';
        this.loadTasks();
      },
      error: (err) => this.message = err.error.message
    });
  }

  logout() {
    this.isLoggedIn = false;
    this.token = '';
    this.tasks = [];
    this.username = '';
    this.password = '';
  }

  getHeaders() {
    return { headers: { authorization: this.token } };
  }

  loadTasks() {
    this.http.get<any[]>(`${this.apiUrl}/tasks`, this.getHeaders())
      .subscribe(tasks => this.tasks = tasks);
  }

  addTask() {
    if (!this.newTask.title) return;
    this.http.post(`${this.apiUrl}/tasks`, this.newTask, this.getHeaders())
      .subscribe(() => {
        this.newTask = { title: '', description: '', status: 'pending' };
        this.loadTasks();
      });
  }

  startEdit(task: any) {
    this.editingTask = { ...task };
  }

  saveEdit() {
    this.http.put(`${this.apiUrl}/tasks/${this.editingTask._id}`,
      this.editingTask, this.getHeaders())
      .subscribe(() => {
        this.editingTask = null;
        this.loadTasks();
      });
  }

  deleteTask(id: string) {
    this.http.delete(`${this.apiUrl}/tasks/${id}`, this.getHeaders())
      .subscribe(() => this.loadTasks());
  }
}