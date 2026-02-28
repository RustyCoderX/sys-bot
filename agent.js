

import OpenAI from "openai";
import {exec, execSync} from "node:child_process";
import {zodTextFormat} from 'openai/helpers/zod'

import {z} from 'zod'



const apiKey = process.env.OPENAI_API_KEY;


const client = new OpenAI({
    apiKey :  apiKey
});


function executeCommand(cmd = '') {

  const result =   execSync(cmd);

  return result.toString();

}


const functionMapping = {
    executeCommand,
}


const SYSTEM_PROMPT = 'ur expert in controlling an users machine and anaylse the users query and take step  what need to be done';


const outputSchema =  z.object({
    type: z.enum('tool_call','text').describe('what kind of response is this'),
    text_content : z.string().optional().nullable().describe('text contet is text'),
    tool_call : z.object({
        tool_name : z.string().describe('name of the tool'),
        params : z.array(z.string())
    }).optional().nullable().describe('params to call  the tool  is tool_call')
})



const messages = [
    {
        role :'system',
        content : SYSTEM_PROMPT
    },
    
]

export async function run(query = '') {


    messages.push({
        role :'user',
        content : query

    })


    while(true){

        const result = await client.responses.create({
            model: 'gpt-4.1',
            input : messages,
            text : {
                format : zodTextFormat(outputSchema,'output'), 
            }
          });

          const parsedOutput = result.output_parsed;


          
      switch(parsedOutput.type){
        case 'tool_call' :{

            const {params,tool_name} = parsedOutput.tool_call;

            console.log(`Tool  call : ${tool_name} : ${params}`);


            if(functionMapping[tool_name]){
                const toolOutput = functionMapping[tool_name](...params);
                console.log(`tool output : ${tool_name}`,toolOutput);
            }

        }
        break;
        case 'text':{

        }break;
      }


    console.log('agent says :',JSON.stringify(result.output_parsed,null,2));

    }


   

     


};


console.log(executeCommand('ls'));

run('make a folder name ayush');
