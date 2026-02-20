import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { config } from '../../shared/Utils/constant';
import { BoardColumn } from '../models/BoardColumn';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface BoardColumnResponse {
    id: number;
    key: string;
    name: string;
    description?: string;
    color: string;
    order: number;
    isDefault: boolean;
    isSystemDefault: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class BoardColumnService {
    #http = inject(HttpClient);

    getBoardColumns(): Observable<BoardColumnResponse[]> {
        return this.#http.get<BoardColumnResponse[]>(`${config.baseUrl}/board-columns`);
    }
}
