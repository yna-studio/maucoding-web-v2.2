export interface AdminPost {
	_id: string;
	title: string;
	nospace_title?: string;
	content?: string | null;
	created_on: number;
	updated_on?: number;
	views?: string | number;
	comments?: number;
	tags?: string[];
	draft?: boolean;
	lang?: string;
	video?: string;
	image?: {
		'600'?: string;
		original?: string;
		small?: string;
	};
	author?: {
		fullname?: string;
		username?: string;
		avatar?: {
			original?: string;
			small?: string;
		};
	};
}

export interface AdminPostInput {
	title: string;
	content: string;
	video: string;
	lang: string;
	tags: string[];
	image: string;
}
