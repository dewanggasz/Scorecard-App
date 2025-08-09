<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinalScorecard;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class FeedbackCommentController extends Controller
{
    use AuthorizesRequests;

    /**
     * Menampilkan semua komentar untuk sebuah scorecard.
     */
    public function index(FinalScorecard $scorecard): JsonResponse
    {
        // Otorisasi: Pastikan hanya user yang berhak yang bisa melihat
        $this->authorize('view', $scorecard);

        $comments = $scorecard->comments()->with('commenter:id,name')->latest()->get();
        return response()->json($comments);
    }

    /**
     * Menyimpan komentar baru.
     */
    public function store(Request $request, FinalScorecard $scorecard): JsonResponse
    {
        // Otorisasi: Pastikan hanya user yang berhak yang bisa berkomentar
        $this->authorize('addComment', $scorecard);

        $validated = $request->validate([
            'comment' => 'required|string|max:2000',
        ]);

        $comment = $scorecard->comments()->create([
            'commenter_id' => Auth::id(),
            'comment' => $validated['comment'],
        ]);

        return response()->json($comment->load('commenter:id,name'), 201);
    }
}
