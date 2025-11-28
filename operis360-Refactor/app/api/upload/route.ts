import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Validate file type (optional, but good practice)
        if (!file.type.startsWith('image/')) {
            return NextResponse.json(
                { error: 'Only image files are allowed' },
                { status: 400 }
            );
        }

        const buffer = await file.arrayBuffer();
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { data, error } = await supabase.storage
            .from('operis360-uploads') // Ensure this bucket exists in Supabase
            .upload(filePath, buffer, {
                contentType: file.type,
                upsert: false
            });

        if (error) {
            console.error('Supabase upload error:', error);
            return NextResponse.json(
                { error: 'Upload failed' },
                { status: 500 }
            );
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('operis360-uploads')
            .getPublicUrl(filePath);

        return NextResponse.json({ file_url: publicUrl });

    } catch (error) {
        console.error('Upload handler error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const fileUrl = searchParams.get('fileUrl');

        if (!fileUrl) {
            return NextResponse.json(
                { error: 'No file URL provided' },
                { status: 400 }
            );
        }

        // Extract file path from Supabase URL
        // Format: https://xxx.supabase.co/storage/v1/object/public/operis360-uploads/uploads/filename.jpg
        const urlParts = fileUrl.split('/operis360-uploads/');
        if (urlParts.length < 2) {
            return NextResponse.json(
                { error: 'Invalid file URL' },
                { status: 400 }
            );
        }

        const filePath = urlParts[1];

        const { error } = await supabase.storage
            .from('operis360-uploads')
            .remove([filePath]);

        if (error) {
            console.error('Supabase delete error:', error);
            return NextResponse.json(
                { error: 'Delete failed' },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Delete handler error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
