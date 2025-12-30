<script lang="ts">
	import { Card, Button } from '$lib/components';
</script>

<svelte:head>
	<title>Documents | Patient Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Documents</h1>
			<p class="text-slate-600">View and upload important documents.</p>
		</div>
		<Button>Upload Document</Button>
	</div>

	<Card variant="bordered">
		<div class="text-center py-12">
			<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
			</svg>
			<p class="text-slate-500 mb-2">No documents uploaded</p>
			<p class="text-sm text-slate-400 mb-4">Upload insurance cards, consent forms, or other documents here.</p>
			<Button>Upload Your First Document</Button>
		</div>
	</Card>

	<div class="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
		<p><strong>Note:</strong> Document upload is a placeholder feature. Please contact us to submit documents.</p>
	</div>
</div>

