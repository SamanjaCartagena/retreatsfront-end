import React, { useState, useRef } from "react";
import { Button } from "../ui/button"
import emailjs from '@emailjs/browser';
import { useToast } from "@/hooks/use-toast";

import ContactWithGlobe from "@/components/ui/contact-with-globe";

const Contact = () => {

  const form = useRef(null);

     const { toast } = useToast();
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };
   
  const [formData, setFormData] = useState({
        user_name:"",
        user_email:"",
        user_message:""
       })
  
  const handleSubmit=(e: React.FormEvent)=>{
    e.preventDefault();

    emailjs
      .sendForm('service_9u700we', 'template_slv7qow', form.current, {
        publicKey: 'iYI6t4bT28fP2liFc',
      })
      .then(
        () => {

          console.log('SUCCESS!');
        },
        (error) => {
          console.log('FAILED...', error.text);
        },
      );
          toast({
      title: "Inquiry Submitted",
      description: `Thank you for your interest. I will get back to you as soon as possible.` ,
    });
    // Reset form
    setFormData({
      user_name: "",
      user_email: "",
      user_message: ""
    });
  };
  return (
    <div className="container mx-auto p-6 border rounded-lg shadow-md bg-white text-black m-4">
      <ContactWithGlobe />



    </div>
  )
}

export default Contact