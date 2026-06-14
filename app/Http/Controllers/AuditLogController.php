<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

class AuditLogController extends Controller
{
    /**
     * Display a listing of system audit logs.
     */
    public function index()
    {
        if (!Auth::user()->isAdmin()) {
            return redirect()->route('dashboard')->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $logs = AuditLog::with('user')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'user' => $log->user ? $log->user->name : 'System/Anonymous',
                    'role' => $log->user ? $log->user->role : 'system',
                    'action' => $log->action,
                    'description' => $log->description,
                    'ip_address' => $log->ip_address,
                    'date' => $log->created_at->format('Y-m-d H:i:s'),
                ];
            });

        return Inertia::render('AuditLogs', [
            'logs' => $logs
        ]);
    }
}
