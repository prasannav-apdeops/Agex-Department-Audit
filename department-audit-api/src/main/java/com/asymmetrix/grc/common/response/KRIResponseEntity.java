package com.asymmetrix.grc.common.response;

import org.springframework.http.HttpStatus;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;

public class KRIResponseEntity {

	private KRIResponseEntity() {
	}

	public static <T> ResponseEntity<KRIResponse<?>> created(T t) {
		return ResponseEntity.status(HttpStatus.CREATED).body(new KRIResponse<T>(t));
	}

	public static <T> ResponseEntity<KRIResponse<T>> success(T t) {
		return ResponseEntity.status(HttpStatus.OK).body(new KRIResponse<T>(t));
	}

	public static <T> ResponseEntity<KRIResponse<?>> badRequest(T t) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new KRIResponse<T>(t));
	}

	public static <T> ResponseEntity<KRIResponse<?>> error(KRIResponse<?> t) {
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(t);
	}

	public static <T> ResponseEntity<KRIResponse<?>> failure(KRIResponse<?> t, HttpStatus status) {
		return ResponseEntity.status(status).body(t);
	}

	public static <T> ResponseEntity<KRIResponse<?>> success(String t) {
		return ResponseEntity.status(HttpStatus.OK).body(new KRIResponse<String>(t));
	}

	public static<T> ResponseEntity<?> downloadAsPDF(byte[] fileByte, String fileName) {
		HttpHeaders headers = new HttpHeaders();
	    headers.setContentType(MediaType.APPLICATION_PDF);
	    String filename = fileName;
	    headers.setContentDispositionFormData(filename, filename);
	    headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
	    return new ResponseEntity<>(fileByte, headers, HttpStatus.OK);
	}
	
	public static <T> ResponseEntity<?> downloadResponse(byte[] fileByte, String fileType, String fileName) {
		ByteArrayResource resource = new ByteArrayResource(fileByte);
		HttpHeaders headers = new HttpHeaders();
		headers.add("Content-disposition", "attachment; filename=" + fileName);
		return ResponseEntity.ok().headers(headers).contentLength(resource.contentLength())
				.contentType(MediaType.parseMediaType(fileType)).body(resource);
	}
	
}
