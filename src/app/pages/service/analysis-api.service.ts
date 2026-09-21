import {
    AnalysisResult,
    AnalyzeUserStoryRequest,
    RewriteUserStoryRequest,
    RewriteUserStoryResponse
} from '@/app/models/analysis.model';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE = 'https://projectmanager.ngrok.app/api/v1';

const NGROK_HEADERS = new HttpHeaders({
    'ngrok-skip-browser-warning': 'true'
});

@Injectable({ providedIn: 'root' })
export class AnalysisApiService {
    private readonly http = inject(HttpClient);

    analyze(payload: AnalyzeUserStoryRequest): Observable<AnalysisResult> {
        return this.http.post<AnalysisResult>(`${API_BASE}/user-stories/analyze`, payload, {
            headers: NGROK_HEADERS
        });
    }

    rewrite(payload: RewriteUserStoryRequest): Observable<RewriteUserStoryResponse> {
        return this.http.post<RewriteUserStoryResponse>(`${API_BASE}/user-stories/rewrite`, payload, {
            headers: NGROK_HEADERS
        });
    }

    getById(analysisId: string): Observable<AnalysisResult> {
        return this.http.get<AnalysisResult>(`${API_BASE}/analyses/${analysisId}`, {
            headers: NGROK_HEADERS
        });
    }

    list(): Observable<AnalysisResult[]> {
        return this.http.get<AnalysisResult[]>(`${API_BASE}/analyses`, {
            headers: NGROK_HEADERS
        });
    }
}
